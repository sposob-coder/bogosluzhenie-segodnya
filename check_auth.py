# -*- coding: utf-8 -*-
import subprocess
import os

print('GH_TOKEN set:', 'GH_TOKEN' in os.environ)
print('GITHUB_TOKEN set:', 'GITHUB_TOKEN' in os.environ)

r = subprocess.run([r'C:\gh\bin\gh.exe', 'auth', 'status'],
                   capture_output=True, text=True)
print('rc', r.returncode)
print('STDOUT:', r.stdout)
print('STDERR:', r.stderr)
