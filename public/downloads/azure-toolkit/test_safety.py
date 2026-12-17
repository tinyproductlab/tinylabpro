"""Local safety regression tests; no real system commands or network requests."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from datetime import datetime
from zoneinfo import ZoneInfo

READ_TEXT = Path.read_text
ROOT = Path(__file__).parent

def load(name, file):
    spec = importlib.util.spec_from_file_location(name, ROOT / file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

g = load('guard', '02-traffic-guard.py')
n = load('network', '03-network-report.py')
h = load('hardening', '01-security.py')

class Safety(unittest.TestCase):
    def setUp(self):
        self.config = dict(interface='eth0', limit_bytes=1000, reserve_bytes=100, cycle_day=1,
                           timezone='UTC', armed=True, action='shutdown', fallback_shutdown=False)
        self.state = dict(interface='eth0', cycle='2026-11-01', tx=800, rx=30,
                          counters=dict(tx=100, rx=20), boot_id='boot', last_action=0)
        self.now = datetime(2026, 11, 20, tzinfo=ZoneInfo('UTC'))

    def test_normal_delta(self):
        s = g.sample(self.config, self.state, dict(tx=200, rx=40), 'boot', self.now)
        self.assertEqual((s['tx'], s['rx']), (900, 50))
        self.assertEqual(self.state['tx'], 800)

    def test_reboot_counts_new_boot(self):
        self.assertEqual(g.sample(self.config,self.state,dict(tx=40,rx=10),'new',self.now)['tx'],840)

    def test_counter_reset(self):
        self.assertEqual(g.sample(self.config,self.state,dict(tx=40,rx=10),'boot',self.now)['tx'],840)

    def test_new_cycle_conservative(self):
        s=g.sample(self.config,self.state,dict(tx=200,rx=40),'boot',datetime(2026,12,1,tzinfo=ZoneInfo('UTC')))
        self.assertEqual((s['tx'],s['cycle']), (100,'2026-12-01'))

    def test_clock_backwards_refused(self):
        with self.assertRaises(ValueError):
            g.sample(self.config,self.state,dict(tx=200,rx=40),'boot',datetime(2026,10,20,tzinfo=ZoneInfo('UTC')))

    def test_interface_change_refused(self):
        self.config['interface']='ens3'
        with self.assertRaises(ValueError): g.sample(self.config,self.state,dict(tx=200,rx=40),'boot',self.now)

    def test_invalid_bool_refused(self):
        self.config['armed']='false'
        with self.assertRaises(ValueError): g.validate(self.config)

    def test_corrupted_counter_refused(self):
        self.state['tx']=-1
        with self.assertRaises(ValueError): g.sample(self.config,self.state,dict(tx=200,rx=40),'boot',self.now)

    def test_period_before_billing_day(self):
        self.assertEqual(g.cycle_label(datetime(2026,1,2),10),'2025-12-10')

    def check_case(self, dry=False, armed=True, action='shutdown', initial=800):
        with tempfile.TemporaryDirectory() as d:
            config=Path(d)/'config.json'; state=Path(d)/'state.json'
            self.config.update(armed=armed,action=action)
            self.state.update(cycle=g.cycle_label(datetime.now(ZoneInfo('UTC')),1),tx=initial)
            config.write_text(json.dumps(self.config));state.write_text(json.dumps(self.state))
            with patch.object(g,'CONFIG',config),patch.object(g,'STATE',state),patch.object(g,'counters',return_value=dict(tx=200,rx=40)),patch.object(g.Path,'read_text',autospec=True,side_effect=lambda p,*a,**kw: 'boot' if str(p)=='/proc/sys/kernel/random/boot_id' else READ_TEXT(p, *a, **kw)),patch.object(g,'execute') as execute:
                g.check(dry_run=dry)
                return execute.call_count

    def test_dry_run_never_executes(self): self.assertEqual(self.check_case(dry=True),0)
    def test_disarmed_never_executes(self): self.assertEqual(self.check_case(armed=False),0)
    def test_alert_never_executes(self): self.assertEqual(self.check_case(action='alert'),0)
    def test_below_threshold_never_executes(self): self.assertEqual(self.check_case(initial=700),0)
    def test_threshold_executes_once(self): self.assertEqual(self.check_case(),1)

    def test_missing_state_does_not_reset(self):
        with tempfile.TemporaryDirectory() as d:
            config=Path(d)/'config';config.write_text(json.dumps(self.config))
            with patch.object(g,'CONFIG',config),patch.object(g,'STATE',Path(d)/'missing'),patch.object(g,'execute') as execute:
                with self.assertRaises(ValueError): g.check()
                execute.assert_not_called()

    def test_failed_http_not_unlocked(self):
        from subprocess import CompletedProcess
        with patch.object(n.subprocess,'run',return_value=CompletedProcess([],0,'{"http_code":403}','')):
            self.assertEqual(n.http_probe('https://example.com')['status'],'incomplete')

    def test_network_failure_reported(self):
        self.assertEqual(n.safe_call(lambda: 1/0)['status'],'unavailable')

    def test_ssh_high_port_and_business_https(self):
        self.assertEqual(h.service_port('443'),443)
        with self.assertRaises(Exception): h.port('22')

if __name__ == '__main__': unittest.main()
