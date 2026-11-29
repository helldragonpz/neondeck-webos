#!/usr/bin/env python3
"""Install a separate KDE TV monitor and a dedicated Sunshine profile, without root."""
import argparse
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.request

ROOT = Path(__file__).resolve().parent
HOME = Path.home()
CONFIG = HOME / '.config/neondeck-tv-monitor'
STATE = HOME / '.local/state/neondeck-tv-monitor'
LIB = HOME / '.local/libexec/neondeck-tv-monitor'
UNITS = HOME / '.config/systemd/user'
HELPER = HOME / '.local/libexec/neondeck-virtual-output'
SERVICES = ['neondeck-tv-stream.service', 'neondeck-tv-monitor.service']


def command(args):
    subprocess.run(args, check=True)


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    path.chmod(0o600)


def install(args):
    if os.environ.get('XDG_SESSION_TYPE') != 'wayland' or 'KDE' not in os.environ.get('XDG_CURRENT_DESKTOP', ''):
        raise SystemExit('Run this installer in your KDE Wayland desktop session.')
    sunshine = shutil.which('sunshine')
    if not sunshine:
        raise SystemExit('Install Sunshine and complete its local account setup first.')
    for tool in ['gcc', 'wayland-scanner', 'pkg-config', 'kbuildsycoca6', 'kscreen-doctor']:
        if not shutil.which(tool):
            raise SystemExit('Missing build/runtime tool: ' + tool)
    if not (CONFIG / 'sunshine.conf').exists():
        for kind, offsets in [(socket.SOCK_STREAM, [-5, 0, 1, 21]), (socket.SOCK_DGRAM, [9, 10, 11])]:
            for offset in offsets:
                with socket.socket(socket.AF_INET, kind) as check:
                    try:
                        check.bind(('', args.port + offset))
                    except OSError:
                        raise SystemExit('TV streaming port is already in use; choose another --port.')
    CONFIG.mkdir(parents=True, exist_ok=True, mode=0o700)
    STATE.mkdir(parents=True, exist_ok=True, mode=0o700)
    (STATE / 'credentials').mkdir(exist_ok=True, mode=0o700)
    LIB.mkdir(parents=True, exist_ok=True)
    UNITS.mkdir(parents=True, exist_ok=True)
    HELPER.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='neondeck-monitor-build-') as work:
        work = Path(work)
        protocol = ROOT / 'protocols/zkde-screencast-unstable-v1.xml'
        command(['wayland-scanner', 'client-header', str(protocol), str(work / 'screencast-client.h')])
        command(['wayland-scanner', 'private-code', str(protocol), str(work / 'screencast-protocol.c')])
        flags = subprocess.check_output(['pkg-config', '--cflags', '--libs', 'wayland-client'], text=True).split()
        command(['gcc', '-O2', '-Wall', '-Wextra', '-I' + str(work), str(ROOT / 'virtual-output.c'),
                 str(work / 'screencast-protocol.c'), *flags, '-o', str(work / HELPER.name)])
        next_helper = HELPER.with_suffix('.new')
        shutil.copyfile(work / HELPER.name, next_helper)
        next_helper.chmod(0o755)
        next_helper.replace(HELPER)
    desktop = HOME / '.local/share/applications/org.neondeck.virtual-output.desktop'
    write(desktop, '[Desktop Entry]\nType=Application\nName=NeonDeck TV virtual monitor\n'
          f'Exec={HELPER}\nIcon=video-display\nNoDisplay=true\nTerminal=false\n'
          'X-KDE-Wayland-Interfaces=zkde_screencast_unstable_v1\n')
    for action, label, arguments in [
            ('on', 'NeonDeck TV monitor - On', 'start neondeck-tv-stream.service'),
            ('off', 'NeonDeck TV monitor - Off', 'stop neondeck-tv-stream.service neondeck-tv-monitor.service')]:
        write(desktop.parent / f'org.neondeck.tv-monitor-{action}.desktop',
              '[Desktop Entry]\nType=Application\n' + f'Name={label}\n'
              f'Exec=systemctl --user {arguments}\nIcon=video-display\nTerminal=false\nCategories=Utility;\n')
    command(['kbuildsycoca6', '--noincremental'])
    command([str(HELPER), '--probe'])
    shutil.copyfile(ROOT / 'monitor.py', LIB / 'monitor.py')
    if not (CONFIG / 'settings.json').exists():
        write(CONFIG / 'settings.json', json.dumps({'name': 'NeonDeck-TV', 'width': 1920, 'height': 1080}, indent=2) + '\n')
    # Read only the credential-file location. The account/password is handled by Sunshine.
    original = args.sunshine_config.expanduser().resolve()
    credentials = original.parent / 'sunshine_state.json'
    if original.exists():
        for line in original.read_text().splitlines():
            if line.split('=', 1)[0].strip() == 'credentials_file' and '=' in line:
                candidate = Path(line.split('=', 1)[1].strip()).expanduser()
                credentials = candidate if candidate.is_absolute() else original.parent / candidate
    if not (CONFIG / 'apps.json').exists():
        write(CONFIG / 'apps.json', json.dumps({'env': {}, 'apps': [
            {'name': 'TV - Fourth monitor', 'image-path': '/usr/share/sunshine/desktop.png'}]}, indent=2) + '\n')
    profile = CONFIG / 'sunshine.conf'
    if not profile.exists():
        options = {'capture': 'kwin', 'output_name': 'Virtual-NeonDeck-TV', 'sunshine_name': 'Tanados TV monitor',
                   'port': str(args.port), 'upnp': 'disabled',
                   'origin_web_ui_allowed': 'pc', 'lan_encryption_mode': '2', 'wan_encryption_mode': '2',
                   'keyboard': 'disabled', 'mouse': 'disabled', 'controller': 'disabled',
                   'system_tray': 'disabled', 'file_apps': str(CONFIG / 'apps.json'),
                   'file_state': str(STATE / 'sunshine-state.json'), 'log_path': str(STATE / 'sunshine.log'),
                   'pkey': str(STATE / 'credentials/cakey.pem'), 'cert': str(STATE / 'credentials/cacert.pem')}
        if credentials.is_file():
            options['credentials_file'] = str(credentials)
        else:
            options['credentials_file'] = str(STATE / 'sunshine-state.json')
        write(profile, ''.join(k + ' = ' + value + '\n' for k, value in options.items()))
    wayland = os.environ.get('WAYLAND_DISPLAY', 'wayland-0')
    if '\n' in wayland or '/' in wayland:
        raise SystemExit('Use the normal KDE Wayland socket name.')
    write(UNITS / SERVICES[1], '[Unit]\nDescription=NeonDeck separate TV monitor\n'
          'After=graphical-session.target\nPartOf=graphical-session.target\nStartLimitBurst=3\n'
          '[Service]\nType=notify\nNotifyAccess=main\nTimeoutStartSec=30\n'
          f'Environment=WAYLAND_DISPLAY={wayland}\nExecStart=/usr/bin/python3 "{LIB / "monitor.py"}" run\n'
          'UMask=0077\nNoNewPrivileges=yes\nRestrictAddressFamilies=AF_UNIX\n'
          'MemoryMax=256M\nRestart=on-failure\nRestartSec=5\nTimeoutStopSec=8\n')
    write(UNITS / SERVICES[0], '[Unit]\nDescription=NeonDeck TV monitor stream\n'
          'Requires=neondeck-tv-monitor.service\nAfter=neondeck-tv-monitor.service graphical-session.target\n'
          'PartOf=graphical-session.target\nStartLimitBurst=3\n'
          f'[Service]\nExecStart="{sunshine}" "{profile}"\n'
          'UMask=0077\nNoNewPrivileges=yes\nRestart=on-failure\nRestartSec=5\nTimeoutStopSec=10\n'
          '[Install]\nWantedBy=graphical-session.target\n')
    command(['systemctl', '--user', 'daemon-reload'])
    active_before = {unit: subprocess.run(['systemctl', '--user', 'is-active', '--quiet', unit]).returncode == 0
                     for unit in SERVICES}
    try:
        command(['systemctl', '--user', 'enable', '--now', SERVICES[0]])
        values = {key.strip(): value.strip() for line in profile.read_text().splitlines() if '=' in line for key, value in [line.split('=', 1)]}
        port = int(values['port'])
        for attempt in range(40):
            try:
                with urllib.request.urlopen(f'http://localhost:{port}/serverinfo', timeout=1) as response:
                    if response.status == 200:
                        break
            except Exception:
                pass
            time.sleep(.25)
        else:
            raise RuntimeError('The dedicated Sunshine profile did not become ready; inspect its local log.')
    except Exception:
        for unit in SERVICES:
            if not active_before[unit]:
                subprocess.run(['systemctl', '--user', 'stop', unit])
        raise
    print(f'TV monitor ready. Pair Tanados TV monitor in Moonlight using Sunshine at https://localhost:{port + 1}')
    print('Select TV - Fourth monitor, then move windows onto the extra screen from the PC.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['install', 'on', 'off', 'status'])
    parser.add_argument('--sunshine-config', type=Path, default=HOME / '.config/sunshine/sunshine.conf')
    parser.add_argument('--port', type=int, default=48189)
    args = parser.parse_args()
    if not 1029 <= args.port <= 65000:
        parser.error('Choose a valid unprivileged base port')
    os.umask(0o077)
    if args.action == 'install':
        install(args)
    elif args.action == 'on':
        command(['systemctl', '--user', 'start', SERVICES[0]])
    elif args.action == 'off':
        command(['systemctl', '--user', 'stop', *SERVICES])
    else:
        subprocess.run(['systemctl', '--user', 'is-active', *SERVICES])
        path = STATE / 'monitor-status.json'
        if path.exists():
            print(path.read_text())


if __name__ == '__main__':
    main()
