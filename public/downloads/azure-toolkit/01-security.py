#!/usr/bin/env python3
"""Ubuntu 24.04 SSH hardening with a timed rollback."""
import argparse
import fcntl
import ipaddress
import json
import os
from pathlib import Path
import pwd
import re
import shutil
import socket
import subprocess
import sys
import time

ROOT = Path('/var/lib/tinylab-hardening')
STATE = ROOT / 'state.json'
DROPIN = Path('/etc/ssh/sshd_config.d/00-tinylab-hardening.conf')
JAIL = Path('/etc/fail2ban/jail.d/tinylab-ssh.local')
INSTALLED = Path('/usr/local/lib/tinylab-cloud/01-security.py')
UNIT = 'tinylab-ssh-rollback'


def run(*args, check=True):
    return subprocess.run(args, check=check, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def save(state):
    temp = STATE.with_suffix('.tmp')
    temp.write_text(json.dumps(state, indent=2) + '\n')
    temp.chmod(0o600)
    temp.replace(STATE)


def reload_ssh():
    run('/usr/sbin/sshd', '-t')
    run('systemctl', 'daemon-reload')
    if run('systemctl', 'is-active', '--quiet', 'ssh.socket', check=False).returncode == 0:
        run('systemctl', 'stop', 'ssh.service')
        run('systemctl', 'restart', 'ssh.socket')
    run('systemctl', 'restart', 'ssh.service')


def snapshot(path, name):
    exists = path.exists()
    if exists:
        shutil.copy2(path, ROOT / name)
    return exists


def restore(path, name, existed):
    if existed:
        shutil.copy2(ROOT / name, path)
    else:
        path.unlink(missing_ok=True)


def rollback(state):
    if not state.get('pending'):
        print('当前没有待回退的变更。')
        return
    restore(Path('/etc/ssh/sshd_config'), 'sshd_config.before', True)
    restore(DROPIN, 'dropin.before', state['dropin_existed'])
    restore(JAIL, 'jail.before', state['jail_existed'])
    reload_ssh()
    # Restore the saved rules instead of trying to invert individual UFW edits.
    shutil.copytree(ROOT / 'ufw.before', '/etc/ufw', dirs_exist_ok=True)
    if state['ufw_active']:
        run('ufw', '--force', 'enable')
        run('ufw', 'reload')
    else:
        run('ufw', '--force', 'disable')
    if state['fail2ban_active']:
        run('systemctl', 'restart', 'fail2ban')
    else:
        run('systemctl', 'stop', 'fail2ban', check=False)
    state['pending'] = False
    state['result'] = 'rolled-back'
    save(state)
    run('systemctl', 'stop', UNIT + '.timer', check=False)
    print('已恢复原 SSH 配置与防火墙规则。新安装的软件保留。')


def plan(args):
    ipaddress.ip_address(args.server_ip)
    account = pwd.getpwnam(args.user)
    keyfile = Path(account.pw_dir) / '.ssh/authorized_keys'
    if not keyfile.is_file() or not any(
        not line.lstrip().startswith('#') and any(key in line for key in ('ssh-ed25519 ', 'ssh-rsa ', 'ecdsa-sha2-'))
        for line in keyfile.read_text().splitlines()
    ):
        raise ValueError('目标用户的 ~/.ssh/authorized_keys 中未找到公钥，先确认能用私钥登录。')
    # Additive Port directives and custom Includes need a manual migration.
    main_config = Path('/etc/ssh/sshd_config')
    configs = [main_config] + list(Path('/etc/ssh/sshd_config.d').glob('*.conf'))
    for config in configs:
        for line in config.read_text().splitlines():
            if re.match(r'^\s*Port\s+', line, re.I):
                raise ValueError('检测到自定义 Port 配置，请人工迁移，脚本未修改：' + str(config))
            if re.match(r'^\s*Include\s+', line, re.I) and line.strip() != 'Include /etc/ssh/sshd_config.d/*.conf':
                raise ValueError('检测到额外 Include，请人工检查后迁移：' + str(config))
    old_ports = [int(line.split()[1]) for line in run('/usr/sbin/sshd', '-T').stdout.splitlines() if line.startswith('port ')]
    if old_ports != [22]:
        raise ValueError('本版仅自动迁移默认 SSH 22 端口。')
    if args.ssh_port in old_ports:
        raise ValueError('新 SSH 端口应与旧端口不同。')
    with socket.socket() as probe:
        probe.bind(('0.0.0.0', args.ssh_port))
    print(f'系统要求 Ubuntu 24.04。SSH 用户 {args.user}，新端口 {args.ssh_port}，旧端口 {old_ports}。')
    print(f'业务 TCP 放行 {args.allow_tcp}，业务 UDP 放行 {args.allow_udp}。现有 UFW 规则会保留。')
    print('请先在云安全组放行新 SSH 端口。apply 后 5 分钟内从新端口登录并 confirm，否则自动回退。')
    print(f'ssh -i ~/.ssh/server_key.pem -p {args.ssh_port} {args.user}@{args.server_ip}')
    return old_ports


def apply(args):
    if STATE.exists():
        raise ValueError('已有加固记录，请先查看 status；避免覆盖备份。回退后需手动归档旧记录再重新 apply。')
    old_ports = plan(args)
    print('开始安装 ufw 和 fail2ban，安装期间 SSH 配置保持原状。', flush=True)
    run('apt-get', 'update')
    run('apt-get', 'install', '-y', 'ufw', 'fail2ban')
    ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    ROOT.chmod(0o700)
    INSTALLED.parent.mkdir(parents=True, exist_ok=True)
    if Path(__file__).resolve() != INSTALLED:
        shutil.copy2(__file__, INSTALLED)
    INSTALLED.chmod(0o755)
    shutil.copytree('/etc/ufw', ROOT / 'ufw.before')
    state = {
        'pending': True, 'created': time.time(), 'port': args.ssh_port, 'user': args.user,
        'old_ports': old_ports,
        'ufw_active': 'Status: active' in run('ufw', 'status').stdout,
        'fail2ban_active': run('systemctl', 'is-active', '--quiet', 'fail2ban', check=False).returncode == 0,
        'dropin_existed': snapshot(DROPIN, 'dropin.before'),
        'jail_existed': snapshot(JAIL, 'jail.before'),
    }
    snapshot(Path('/etc/ssh/sshd_config'), 'sshd_config.before')
    save(state)
    run('systemd-run', '--unit=' + UNIT, '--on-active=5m', '--timer-property=AccuracySec=1s',
        '/usr/bin/python3', str(INSTALLED), 'rollback')
    try:
        main = Path('/etc/ssh/sshd_config')
        if 'Include /etc/ssh/sshd_config.d/*.conf' not in main.read_text():
            main.write_text('Include /etc/ssh/sshd_config.d/*.conf\n' + main.read_text())
        DROPIN.parent.mkdir(parents=True, exist_ok=True)
        ports = sorted(set(old_ports + [args.ssh_port]))
        DROPIN.write_text(''.join(f'Port {p}\n' for p in ports) +
                          'PubkeyAuthentication yes\nPasswordAuthentication no\n'
                          'KbdInteractiveAuthentication no\nPermitEmptyPasswords no\nPermitRootLogin prohibit-password\n')
        client = os.environ.get('SSH_CONNECTION', '127.0.0.1 0 127.0.0.1 22').split()[0]
        effective = run('/usr/sbin/sshd', '-T', '-C', f'user={args.user},host=localhost,addr={client}').stdout
        for required in ('passwordauthentication no', 'kbdinteractiveauthentication no', 'pubkeyauthentication yes'):
            if required not in effective.splitlines():
                raise ValueError('现有 Match 或配置文件覆盖了预期值：' + required)
        for port in ports + args.allow_tcp:
            run('ufw', 'allow', f'{port}/tcp')
        for port in args.allow_udp:
            run('ufw', 'allow', f'{port}/udp')
        run('ufw', 'default', 'deny', 'incoming')
        run('ufw', 'default', 'allow', 'outgoing')
        run('ufw', '--force', 'enable')
        JAIL.parent.mkdir(parents=True, exist_ok=True)
        JAIL.write_text('[sshd]\nenabled = true\nbackend = systemd\nport = ' +
                        ','.join(str(p) for p in ports) + '\nmaxretry = 5\nfindtime = 10m\nbantime = 1h\n')
        reload_ssh()
        run('systemctl', 'enable', '--now', 'fail2ban')
        run('systemctl', 'restart', 'fail2ban')
        print('已应用。请保持此窗口开着，在另一个终端从新端口登录，然后执行：')
        print(f'sudo --preserve-env=SSH_CONNECTION python3 {INSTALLED} confirm')
    except Exception:
        rollback(state)
        raise


def confirm():
    state = json.loads(STATE.read_text())
    if not state.get('pending'):
        raise ValueError('当前没有待确认的变更。')
    connection = os.environ.get('SSH_CONNECTION', '').split()
    if len(connection) != 4 or connection[3] != str(state['port']):
        raise ValueError('请从新 SSH 端口登录，再使用 sudo --preserve-env=SSH_CONNECTION 执行 confirm。')
    # Finish closing old listeners while the rollback timer is still armed.
    text = DROPIN.read_text().splitlines()
    DROPIN.write_text('\n'.join(line for line in text if not line.startswith('Port ')) + f'\nPort {state["port"]}\n')
    reload_ssh()
    JAIL.write_text(JAIL.read_text().replace('port = ' + ','.join(str(p) for p in sorted(set(state['old_ports'] + [state['port']]))),
                                           'port = ' + str(state['port'])))
    run('systemctl', 'restart', 'fail2ban')
    state['pending'] = False
    state['result'] = 'confirmed'
    save(state)
    run('systemctl', 'stop', UNIT + '.timer', check=False)
    print('新端口已确认，回退计时已取消。请再用 ss -lntp 核对实际监听，确认后可在云安全组关闭旧 SSH 端口。')


def service_port(value):
    number = int(value)
    if not 1 <= number <= 65535:
        raise argparse.ArgumentTypeError('业务端口必须为 1 到 65535。')
    return number


def port(value):
    number = int(value)
    if not 1024 <= number <= 65535:
        raise argparse.ArgumentTypeError('端口必须为 1024 到 65535。')
    return number


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    for name in ('plan', 'apply'):
        item = sub.add_parser(name)
        item.add_argument('--user', required=True)
        item.add_argument('--server-ip', required=True)
        item.add_argument('--ssh-port', type=port, default=22022)
        item.add_argument('--allow-tcp', type=service_port, action='append', default=[])
        item.add_argument('--allow-udp', type=service_port, action='append', default=[])
    for name in ('confirm', 'rollback', 'status'):
        sub.add_parser(name)
    args = parser.parse_args()
    if args.command == 'status':
        print(STATE.read_text() if STATE.exists() else '尚未应用。')
        return
    if os.geteuid() != 0:
        parser.error('请在 Ubuntu 服务器使用 sudo 运行。')
    release = Path('/etc/os-release').read_text()
    if 'ID=ubuntu' not in release or 'VERSION_ID="24.04"' not in release:
        parser.error('本版仅针对 Ubuntu 24.04 LTS。')
    with open('/run/lock/tinylab-hardening.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if args.command == 'plan':
            plan(args)
        elif args.command == 'apply':
            apply(args)
        elif args.command == 'confirm':
            confirm()
        else:
            rollback(json.loads(STATE.read_text()))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as error:
        print('失败：' + str(error), file=sys.stderr)
        if isinstance(error, subprocess.CalledProcessError):
            print(error.stderr, file=sys.stderr)
        sys.exit(1)
