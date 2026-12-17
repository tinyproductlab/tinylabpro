#!/usr/bin/env python3
"""Local outbound-traffic budget guard for Ubuntu with optional Azure deallocation."""
import argparse
from datetime import datetime, timezone
from decimal import Decimal
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

ROOT = Path('/var/lib/tinylab-traffic')
CONFIG = ROOT / 'config.json'
STATE = ROOT / 'state.json'
SCRIPT = Path('/usr/local/lib/tinylab-cloud/02-traffic-guard.py')
SYSTEMD = Path('/etc/systemd/system')
NO_PROXY = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def atomic_json(path, value):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')
    temp.chmod(0o600)
    temp.replace(path)


def gb(value):
    number = Decimal(str(value))
    if not number.is_finite() or number < 0:
        raise ValueError('GB 必须是非负有限数字。')
    return int(number * 1_000_000_000)


def cycle_label(now, day):
    year, month = now.year, now.month
    if now.day < day:
        month -= 1
        if month == 0:
            year, month = year - 1, 12
    return f'{year:04d}-{month:02d}-{day:02d}'


def counters(interface):
    if not re.fullmatch(r'[A-Za-z0-9_.:-]+', interface) or interface == 'lo':
        raise ValueError('无效的外网网卡名。')
    base = Path('/sys/class/net') / interface / 'statistics'
    return {kind: int((base / (kind + '_bytes')).read_text()) for kind in ('tx', 'rx')}


def sample(config, state, current, boot_id, now):
    """Update totals without losing bytes on reboot or interface reset."""
    if state['interface'] != config['interface']:
        raise ValueError('网卡配置已变化，需先核对统计基线，不能直接复用旧计数器。')
    label = cycle_label(now, config['cycle_day'])
    if label < state['cycle']:
        raise ValueError('系统时间早于已记录的统计周期，拒绝清零累计流量。')
    for direction in ('tx', 'rx'):
        if any(type(v) is not int or v < 0 for v in (state[direction], state['counters'][direction], current[direction])):
            raise ValueError('统计计数器损坏，拒绝自动重置。')
    result = dict(state)
    if label != state['cycle']:
        result.update(cycle=label, tx=0, rx=0, last_action=0)
    for direction in ('tx', 'rx'):
        previous = state['counters'][direction]
        delta = current[direction] if boot_id != state['boot_id'] or current[direction] < previous else current[direction] - previous
        # A cross-boundary sample is charged to the new period, conservatively.
        result[direction] += delta
    result.update(counters=current, boot_id=boot_id, updated=now.isoformat())
    return result


def validate(config):
    for name in ('armed', 'fallback_shutdown'):
        if type(config[name]) is not bool:
            raise ValueError(name + ' 必须使用 JSON 布尔值 true 或 false。')
    for name in ('limit_bytes', 'reserve_bytes', 'cycle_day'):
        if type(config[name]) is not int:
            raise ValueError(name + ' 必须是整数。')
    if config['action'] not in ('alert', 'shutdown', 'azure-deallocate'):
        raise ValueError('未知动作。')
    if not 1 <= config['cycle_day'] <= 28:
        raise ValueError('周期起始日需要为 1 到 28。')
    if config['limit_bytes'] <= 0 or not 0 <= config['reserve_bytes'] < config['limit_bytes']:
        raise ValueError('限额必须大于零，余量必须小于限额。')
    ZoneInfo(config['timezone'])


def azure_context():
    meta_url = 'http://169.254.169.254/metadata/instance/compute?api-version=2021-02-01'
    with NO_PROXY.open(urllib.request.Request(meta_url, headers={'Metadata': 'true'}), timeout=8) as response:
        metadata = json.load(response)
    resource = metadata['resourceId']
    if not re.fullmatch(r'/subscriptions/[^/]+/resourceGroups/[^/]+/providers/Microsoft.Compute/virtualMachines/[^/]+', resource, re.I):
        raise ValueError('Azure 元数据没有返回有效的当前虚拟机资源 ID。')
    query = urllib.parse.urlencode({'api-version': '2018-02-01', 'resource': 'https://management.azure.com/'})
    request = urllib.request.Request('http://169.254.169.254/metadata/identity/oauth2/token?' + query, headers={'Metadata': 'true'})
    with NO_PROXY.open(request, timeout=8) as response:
        token = json.load(response)['access_token']
    return resource, token


def preflight(config):
    if config['action'] == 'azure-deallocate':
        resource, token = azure_context()
        request = urllib.request.Request('https://management.azure.com' + urllib.parse.quote(resource, safe='/') + '?api-version=2024-07-01',
                                         headers={'Authorization': 'Bearer ' + token})
        with NO_PROXY.open(request, timeout=10) as response:
            if response.status != 200:
                raise ValueError('Azure 当前虚拟机读取权限验证失败。')
    elif config['action'] == 'shutdown' and not shutil.which('shutdown'):
        raise ValueError('找不到 shutdown 命令。')


def execute(config):
    if config['action'] == 'shutdown':
        subprocess.run(['shutdown', '-h', 'now'], check=True)
        return
    resource, token = azure_context()
    request = urllib.request.Request('https://management.azure.com' + urllib.parse.quote(resource, safe='/') + '/deallocate?api-version=2024-07-01',
                                     data=b'', method='POST', headers={'Authorization': 'Bearer ' + token})
    with NO_PROXY.open(request, timeout=15) as response:
        if response.status not in (200, 202, 204):
            raise ValueError('Azure 未接受释放请求。')
    print('Azure 已接受当前虚拟机的释放请求。', flush=True)


def check(dry_run=False):
    config = json.loads(CONFIG.read_text())
    validate(config)
    if not STATE.exists():
        raise ValueError('统计状态文件缺失，拒绝自动从零开始。请核对真实累计流量后恢复状态。')
    state = json.loads(STATE.read_text())
    now = datetime.now(ZoneInfo(config['timezone']))
    state = sample(config, state, counters(config['interface']), Path('/proc/sys/kernel/random/boot_id').read_text().strip(), now)
    atomic_json(STATE, state)
    trip = config['limit_bytes'] - config['reserve_bytes']
    exceeded = state['tx'] >= trip
    print(json.dumps({'cycle': state['cycle'], 'outbound_GB': round(state['tx'] / 1e9, 4),
                      'inbound_GB': round(state['rx'] / 1e9, 4), 'trigger_GB': trip / 1e9,
                      'armed': config['armed'], 'action': config['action'], 'exceeded': exceeded,
                      'dry_run': dry_run}, ensure_ascii=False), flush=True)
    if not exceeded or dry_run or not config['armed'] or config['action'] == 'alert':
        return
    if time.time() - state.get('last_action', 0) < 300:
        return
    state['last_action'] = time.time()
    atomic_json(STATE, state)
    try:
        execute(config)
    except Exception:
        if config['action'] == 'azure-deallocate' and config['fallback_shutdown']:
            print('Azure 释放失败，按配置退回系统关机。系统关机仍可能产生计算费用。', file=sys.stderr, flush=True)
            subprocess.run(['shutdown', '-h', 'now'], check=True)
        raise


def install(args):
    release = Path('/etc/os-release').read_text()
    if 'ID=ubuntu' not in release or 'VERSION_ID="24.04"' not in release:
        raise ValueError('本版安装器仅针对 Ubuntu 24.04 LTS。')
    if CONFIG.exists() or STATE.exists():
        raise ValueError('已有配置或累计数据，拒绝重新安装覆盖。调整限额请编辑配置文件。')
    current = counters(args.interface)
    config = {'interface': args.interface, 'limit_bytes': gb(args.limit_gb), 'reserve_bytes': gb(args.reserve_gb),
              'cycle_day': args.cycle_day, 'timezone': args.timezone, 'action': args.action,
              'armed': args.arm, 'fallback_shutdown': args.fallback_shutdown}
    validate(config)
    initial = gb(args.initial_used_gb)
    if args.arm:
        preflight(config)
    ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    ROOT.chmod(0o700)
    now = datetime.now(ZoneInfo(config['timezone']))
    state = {'interface': args.interface, 'cycle': cycle_label(now, args.cycle_day), 'tx': initial, 'rx': 0,
             'counters': current, 'boot_id': Path('/proc/sys/kernel/random/boot_id').read_text().strip(),
             'updated': now.isoformat(), 'last_action': 0}
    atomic_json(CONFIG, config)
    atomic_json(STATE, state)
    SCRIPT.parent.mkdir(parents=True, exist_ok=True)
    if Path(__file__).resolve() != SCRIPT:
        shutil.copy2(__file__, SCRIPT)
    SCRIPT.chmod(0o755)
    (SYSTEMD / 'tinylab-traffic.service').write_text('[Unit]\nDescription=TinyProductLab outbound traffic guard\nAfter=network-online.target\nWants=network-online.target\n[Service]\nType=oneshot\nUMask=0077\nExecStart=/usr/bin/python3 ' + str(SCRIPT) + ' check\nTimeoutStartSec=90\n')
    (SYSTEMD / 'tinylab-traffic.timer').write_text('[Unit]\nDescription=Check outbound traffic every minute\n[Timer]\nOnBootSec=30s\nOnUnitActiveSec=60s\nAccuracySec=1s\n[Install]\nWantedBy=timers.target\n')
    subprocess.run(['systemctl', 'daemon-reload'], check=True)
    subprocess.run(['systemctl', 'enable', '--now', 'tinylab-traffic.timer'], check=True)
    print('已安装，每分钟检查一次。出站触发阈值 GB：', (config['limit_bytes'] - config['reserve_bytes']) / 1e9)
    print('自动动作已启用：', config['armed'], '；动作：', config['action'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    install_parser = sub.add_parser('install')
    install_parser.add_argument('--interface', required=True)
    install_parser.add_argument('--limit-gb', required=True)
    install_parser.add_argument('--reserve-gb', default='5')
    install_parser.add_argument('--initial-used-gb', required=True)
    install_parser.add_argument('--cycle-day', type=int, default=1)
    install_parser.add_argument('--timezone', default='UTC')
    install_parser.add_argument('--action', choices=('alert', 'shutdown', 'azure-deallocate'), default='alert')
    install_parser.add_argument('--fallback-shutdown', action='store_true')
    install_parser.add_argument('--arm', action='store_true')
    sub.add_parser('status')
    item = sub.add_parser('check')
    item.add_argument('--dry-run', action='store_true')
    sub.add_parser('arm')
    sub.add_parser('disarm')
    args = parser.parse_args()
    if os.geteuid() != 0:
        parser.error('请在 Ubuntu 服务器使用 sudo 运行。')
    ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (ROOT / 'lock').open('w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if args.command == 'install':
            install(args)
        elif args.command in ('status', 'check'):
            check(dry_run=args.command == 'status' or args.dry_run)
        else:
            config = json.loads(CONFIG.read_text())
            validate(config)
            if args.command == 'arm':
                preflight(config)
            config['armed'] = args.command == 'arm'
            atomic_json(CONFIG, config)
            print('自动动作已启用：', config['armed'])


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print('流量保护错误：' + str(error), file=sys.stderr)
        sys.exit(1)
