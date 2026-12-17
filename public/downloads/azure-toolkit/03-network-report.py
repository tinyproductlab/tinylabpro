#!/usr/bin/env python3
"""Read-only server egress, return-route, IP reputation and streaming reachability report."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import ipaddress
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import urllib.parse
import urllib.request

METRICS = '{"http_code":%{http_code},"download_bytes":%{size_download},"upload_bytes":%{size_upload},"download_Bps":%{speed_download},"upload_Bps":%{speed_upload},"time_s":%{time_total},"ttfb_s":%{time_starttransfer}}'
NO_PROXY = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def fetch_json(url, headers=None):
    request = urllib.request.Request(url, headers=headers or {'User-Agent': 'TinyProductLab-network-report/1.0'})
    with NO_PROXY.open(request, timeout=12) as response:
        return json.load(response)


def safe_call(function):
    try:
        return function()
    except Exception as error:
        return {'status': 'unavailable', 'detail': type(error).__name__ + ': ' + str(error)}


def http_probe(url, upload_file=None, timeout=25):
    command = ['curl', '--noproxy', '*', '-L', '-sS', '--connect-timeout', '8', '--max-time', str(timeout),
               '--max-filesize', '3000000' if upload_file is None and 'speed.cloudflare.com' not in url else '200000000',
               '-A', 'Mozilla/5.0 TinyProductLab-Network-Report', '-o', '/dev/null', '-w', METRICS]
    if upload_file is not None:
        command.extend(['--data-binary', '@' + str(upload_file)])
    command.append(url)
    result = subprocess.run(command, capture_output=True, text=True, timeout=timeout + 5)
    try:
        data = json.loads(result.stdout)
    except json.JSONDecodeError:
        data = {}
    data.update(url=url, curl_exit=result.returncode, error=result.stderr.strip())
    data['status'] = 'ok' if result.returncode == 0 and 200 <= data.get('http_code', 0) < 400 else 'incomplete'
    if data.get('download_Bps'):
        data['download_Mbps'] = round(data['download_Bps'] * 8 / 1e6, 3)
    if data.get('upload_Bps'):
        data['upload_Mbps'] = round(data['upload_Bps'] * 8 / 1e6, 3)
    return data


def return_route(address):
    if not address:
        return {'status': 'not-run', 'detail': '未提供回程目标，且当前环境没有 SSH_CONNECTION。'}
    ipaddress.ip_address(address)
    if shutil.which('mtr'):
        command = ['mtr', '--report', '--report-cycles', '3', '--no-dns', '--max-ttl', '20', address]
    elif shutil.which('traceroute'):
        command = ['traceroute', '-n', '-m', '15', '-w', '1', '-q', '1', address]
    else:
        return {'status': 'not-run', 'detail': '请先安装 mtr-tiny 或 traceroute。', 'target': address}
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=45)
        return {'status': 'ok' if result.returncode == 0 else 'incomplete', 'target': address,
                'output': result.stdout, 'error': result.stderr}
    except subprocess.TimeoutExpired as error:
        output = error.stdout or b''
        return {'status': 'incomplete', 'target': address, 'output': output.decode(errors='replace') if isinstance(output, bytes) else output,
                'error': '45 秒超时，保留已返回的路由。'}


def reputation(address):
    result = {'status': 'partial', 'note': '黑名单线索和举报分数不能证明 IP 绝对纯净。', 'dnsbl': {}}
    parsed = ipaddress.ip_address(address)
    if parsed.version == 4:
        host = '.'.join(reversed(address.split('.'))) + '.bl.spamcop.net'
        try:
            codes = socket.gethostbyname_ex(host)[2]
            listed = '127.0.0.2' in codes
            result['dnsbl']['SpamCop'] = {'status': 'listed' if listed else 'unknown-response', 'codes': codes}
        except socket.gaierror as error:
            result['dnsbl']['SpamCop'] = {'status': 'no-record' if error.errno == socket.EAI_NONAME else 'unavailable',
                                        'note': '无记录只表示本次查询未返回名单记录。'}
    else:
        result['dnsbl']['SpamCop'] = {'status': 'not-supported', 'note': '此检查只实现 IPv4。'}
    key = os.environ.get('ABUSEIPDB_API_KEY')
    if not key:
        result['abuseipdb'] = {'status': 'not-configured', 'note': '可选设置 ABUSEIPDB_API_KEY 后查询 90 天举报分数。'}
        return result
    url = 'https://api.abuseipdb.com/api/v2/check?' + urllib.parse.urlencode({'ipAddress': address, 'maxAgeInDays': 90})
    response = fetch_json(url, {'Key': key, 'Accept': 'application/json'})['data']
    result['abuseipdb'] = {k: response.get(k) for k in ('abuseConfidenceScore', 'totalReports', 'lastReportedAt', 'usageType', 'isTor')}
    result['abuseipdb']['status'] = 'ok'
    return result


def environment():
    data = {}
    if shutil.which('uname'):
        data['kernel'] = subprocess.run(['uname', '-srmo'], capture_output=True, text=True).stdout.strip()
    release = Path('/etc/os-release')
    if release.exists():
        data['os_release'] = release.read_text()
    if shutil.which('sysctl'):
        data['tcp'] = subprocess.run(['sysctl', 'net.ipv4.tcp_congestion_control', 'net.core.default_qdisc'], capture_output=True, text=True).stdout.strip()
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', help='全新报告目录，默认使用带日期的目录')
    parser.add_argument('--download-mb', type=int, default=20, help='下载测试字节数，十进制 MB，1 到 100')
    parser.add_argument('--upload-mb', type=int, default=5, help='上传测试大小，十进制 MB，0 到 20，0 跳过')
    parser.add_argument('--return-ip', help='回程目标公网 IP，默认取本次 SSH 客户端地址')
    parser.add_argument('--skip-route', action='store_true')
    args = parser.parse_args()
    if not 1 <= args.download_mb <= 100 or not 0 <= args.upload_mb <= 20:
        parser.error('下载范围 1..100 MB，上传范围 0..20 MB。')
    if not shutil.which('curl'):
        parser.error('请先安装 curl。')
    socket.setdefaulttimeout(6)
    connection = os.environ.get('SSH_CONNECTION', '').split()
    target = args.return_ip or (connection[0] if connection else None)
    if target:
        ipaddress.ip_address(target)
    output = Path(args.output or ('cloud-report-' + datetime.now().strftime('%Y%m%d-%H%M%S'))).resolve()
    output.mkdir(mode=0o700, parents=True, exist_ok=False)
    report = {'generated_utc': datetime.now(timezone.utc).isoformat(), 'environment': environment(),
              'scope': '当前运行机器的出口。回程为服务器到目标 IP 的探测，流媒体只做 HTTP 可达性检查。'}
    print(f'开始检测。测速约下载 {args.download_mb} MB、上传 {args.upload_mb} MB，此外还有网页与 IP 数据查询。', flush=True)
    identity = safe_call(lambda: fetch_json('https://ipinfo.io/json'))
    report['ip_info'] = identity
    address = identity.get('ip')
    if not address:
        fallback = safe_call(lambda: fetch_json('https://api.ipify.org?format=json'))
        address = fallback.get('ip')
        report['ip_fallback'] = fallback
    with tempfile.TemporaryDirectory() as directory, ThreadPoolExecutor(max_workers=4) as pool:
        upload = Path(directory) / 'upload.bin'
        if args.upload_mb:
            with upload.open('wb') as file:
                for _ in range(args.upload_mb):
                    file.write(os.urandom(1_000_000))
        jobs = {
            'download': lambda: http_probe('https://speed.cloudflare.com/__down?bytes=' + str(args.download_mb * 1_000_000)),
            'return_route': lambda: {'status': 'skipped'} if args.skip_route else return_route(target),
            'ip_reputation': lambda: reputation(address) if address else {'status': 'unavailable', 'detail': '没有取得出口 IP。'},
            'netflix': lambda: http_probe('https://www.netflix.com/'),
            'disney_plus': lambda: http_probe('https://www.disneyplus.com/'),
            'youtube_premium': lambda: http_probe('https://www.youtube.com/premium'),
        }
        if args.upload_mb:
            jobs['upload'] = lambda: http_probe('https://speed.cloudflare.com/__up', upload)
        futures = {name: pool.submit(safe_call, job) for name, job in jobs.items()}
        for name, future in futures.items():
            report[name] = future.result()
            print(name, report[name].get('status'), flush=True)
    notes = [
        '速度受测试源、链路和短样本影响，服务器出口速度不等于手机经过节点的实际速度。',
        '回程目标默认是 SSH_CONNECTION 的客户端 IP。跳板登录时它可能是跳板地址，可用 --return-ip 指定。',
        '中间跳不回应或丢 ICMP 报文，不足以证明业务流量丢包。',
        'IP 黑名单与举报数据是信誉线索。没有配置评分数据源时报告显示未配置。',
        'Netflix、Disney+、YouTube 的 HTTP 200/重定向不代表账号具备播放资格，实际播放和解锁仍需登录验证。',
        '报告含真实 IP 和路由，分享前自行检查并脱敏。',
    ]
    report['interpretation'] = notes
    report['sources'] = ['https://github.com/cloudflare/speedtest', 'https://www.spamcop.net/bl.shtml', 'https://docs.abuseipdb.com/']
    json_path = output / 'report.json'
    json_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    lines = ['# 云服务器网络检测报告', '', '生成时间 ' + report['generated_utc'], '', report['scope'], '']
    for name, data in report.items():
        if name in ('generated_utc', 'scope', 'interpretation', 'sources'):
            continue
        lines.extend(['## ' + name, '', '```json', json.dumps(data, ensure_ascii=False, indent=2), '```', ''])
    lines.extend(['## 结果说明', ''] + ['- ' + note for note in notes])
    md_path = output / 'report.md'
    md_path.write_text('\n'.join(lines) + '\n')
    for path in (json_path, md_path):
        path.chmod(0o600)
    print('报告已保存到 ' + str(output))


if __name__ == '__main__':
    main()
