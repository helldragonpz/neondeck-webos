#!/usr/bin/env python3
"""Keep one KDE virtual TV output alive, preserving the other displays."""
import json
import os
from pathlib import Path
import re
import signal
import socket
import subprocess
import sys
import time

CONFIG = Path.home() / '.config/neondeck-tv-monitor/settings.json'
STATE = Path.home() / '.local/state/neondeck-tv-monitor'
HELPER = Path.home() / '.local/libexec/neondeck-virtual-output'


def outputs():
    return json.loads(subprocess.check_output(['kscreen-doctor', '-j'], timeout=8))['outputs']


def signature(output):
    mode = next((m for m in output['modes'] if m['id'] == output['currentModeId']), {})
    return {k: output.get(k) for k in ('name', 'enabled', 'pos', 'scale', 'rotation', 'priority')} | {
        'mode': mode.get('size'), 'hz': round(mode.get('refreshRate', 0), 2)}


def plan(existing, name):
    enabled = [o for o in existing if o['enabled']]
    if not enabled:
        raise RuntimeError('An existing desktop output is required')
    primary = min(enabled, key=lambda o: o['priority'] or 999)
    right = max(o['pos']['x'] + round(o['size']['width'] / o['scale']) for o in enabled)
    args = [f'output.{name}.position.{right},{primary["pos"]["y"]}',
            f'output.{name}.rotation.none', f'output.{name}.scale.1',
            f'output.{name}.priority.{max(o["priority"] for o in enabled) + 1}']
    # kscreen-doctor can reorder priorities unless every current priority is explicit.
    args += [f'output.{o["name"]}.priority.{o["priority"]}' for o in enabled]
    return args


def save(data):
    STATE.mkdir(parents=True, exist_ok=True, mode=0o700)
    target = STATE / 'monitor-status.json'
    temp = target.with_suffix('.new')
    temp.write_text(json.dumps(data, indent=2) + '\n')
    temp.chmod(0o600)
    temp.replace(target)


def notify(message):
    address = os.environ.get('NOTIFY_SOCKET')
    if address:
        with socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM) as conn:
            conn.connect('\0' + address[1:] if address.startswith('@') else address)
            conn.sendall(message.encode())


def run():
    os.umask(0o077)
    config = json.loads(CONFIG.read_text())
    if not re.fullmatch(r'[A-Za-z][A-Za-z0-9-]{0,30}', config['name']):
        raise RuntimeError('Invalid virtual output name')
    if not (640 <= config['width'] <= 3840 and 480 <= config['height'] <= 2160):
        raise RuntimeError('Unsupported virtual output resolution')
    before = outputs()
    name = 'Virtual-' + config['name']
    if any(o['name'] == name for o in before):
        raise RuntimeError('A TV output with this name already exists; it was preserved')
    child = subprocess.Popen([str(HELPER), config['name'], str(config['width']), str(config['height'])])
    stopping = False

    def stop(signum, frame):
        nonlocal stopping
        stopping = True

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    try:
        deadline = time.monotonic() + 15
        while True:
            if stopping or child.poll() is not None:
                raise RuntimeError('Virtual output creation stopped')
            current = outputs()
            if any(o['name'] == name for o in current):
                break
            if time.monotonic() >= deadline:
                raise RuntimeError('KDE did not expose the virtual output')
            time.sleep(.2)
        subprocess.run(['kscreen-doctor', *plan(before, name)], check=True, timeout=10)
        current = outputs()
        for original in before:
            now = next((o for o in current if o['name'] == original['name']), None)
            if now is None or signature(now) != signature(original):
                raise RuntimeError('Physical display settings changed; removing the test output')
        save({'ready': True, 'output': name, 'width': config['width'], 'height': config['height'],
              'physicalDisplaysPreserved': True, 'outputs': [signature(o) for o in current]})
        notify('READY=1\nSTATUS=Separate TV monitor ready; physical displays preserved')
        while not stopping:
            if child.poll() is not None:
                raise RuntimeError('The virtual output process stopped')
            time.sleep(.3)
    finally:
        if child.poll() is None:
            child.terminate()
            try:
                child.wait(timeout=5)
            except subprocess.TimeoutExpired:
                child.kill()
                child.wait()
        save({'ready': False, 'output': name})


if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == 'run':
        try:
            run()
        except Exception as error:
            print(str(error), file=sys.stderr)
            sys.exit(1)
    else:
        print(json.dumps({'outputs': [signature(o) for o in outputs()]}, indent=2))
