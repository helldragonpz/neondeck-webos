import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('monitor', Path(__file__).resolve().parents[1] / 'host/kde/monitor.py')
monitor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(monitor)


class MonitorPlan(unittest.TestCase):
    def test_append_after_portrait_and_preserve_primary(self):
        existing = [
            {'name': 'DP-left', 'enabled': True, 'pos': {'x': 0, 'y': 0}, 'size': {'width': 1080, 'height': 1920}, 'scale': 1, 'priority': 2},
            {'name': 'HDMI-main', 'enabled': True, 'pos': {'x': 1080, 'y': 536}, 'size': {'width': 1920, 'height': 1080}, 'scale': 1, 'priority': 1},
            {'name': 'HDMI-right', 'enabled': True, 'pos': {'x': 3000, 'y': 536}, 'size': {'width': 1920, 'height': 1080}, 'scale': 1, 'priority': 3},
            {'name': 'unused', 'enabled': False}]
        args = monitor.plan(existing, 'Virtual-TV')
        self.assertIn('output.Virtual-TV.position.4920,536', args)
        self.assertIn('output.Virtual-TV.rotation.none', args)
        self.assertIn('output.Virtual-TV.priority.4', args)
        for output in existing[:3]:
            self.assertIn(f'output.{output["name"]}.priority.{output["priority"]}', args)
        self.assertFalse(any('.mode.' in arg or '.disable' in arg for arg in args))

    def test_no_existing_desktop_is_rejected(self):
        with self.assertRaises(RuntimeError):
            monitor.plan([], 'Virtual-TV')

    def test_mode_renumbering_is_not_a_physical_change(self):
        output = {'name': 'HDMI', 'enabled': True, 'pos': {'x': 0, 'y': 0}, 'scale': 1, 'rotation': 1, 'priority': 1,
                  'currentModeId': '1', 'modes': [{'id': '1', 'size': {'width': 1920, 'height': 1080}, 'refreshRate': 60}]}
        updated = {**output, 'currentModeId': '23', 'modes': [{**output['modes'][0], 'id': '23'}]}
        self.assertEqual(monitor.signature(output), monitor.signature(updated))
        updated['priority'] = 2
        self.assertNotEqual(monitor.signature(output), monitor.signature(updated))


if __name__ == '__main__':
    unittest.main()
