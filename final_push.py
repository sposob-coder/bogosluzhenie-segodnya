# -*- coding: utf-8 -*-
"""Пересборка индекса (без check.py), коммит и push."""
import subprocess, sys, io, os
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
GIT = r'D:\git\cmd\git.exe'
env = dict(os.environ)
env['PATH'] = r'D:\git\cmd;D:\gh\bin;' + env.get('PATH', '')
root = r'D:\Koda Desktop\BoSe'
os.chdir(root)

# удаление индекса и повторное добавление (check.py теперь в .gitignore)
idx = os.path.join(root, '.git', 'index')
if os.path.exists(idx):
    os.remove(idx)
r = subprocess.run([GIT, 'add', '-A'], capture_output=True, env=env)
print('add rc =', r.returncode)

# проверка что check.py больше нет
r = subprocess.run([GIT, 'ls-files'], capture_output=True, env=env)
files = r.stdout.decode('utf-8', 'replace').splitlines()
print('check.py в индексе:', 'check.py' in files)
print('Всего файлов:', len(files))

mf = os.path.join(root, '.commitmsg')
with open(mf, 'w', encoding='utf-8') as f:
    f.write('Убрать вспомогательные скрипты check.py и др. из отслеживания\n')
r = subprocess.run([GIT, 'commit', '-q', '-F', '.commitmsg'], capture_output=True, env=env)
os.remove(mf)
print('commit rc =', r.returncode)
if r.returncode:
    print(r.stdout.decode('utf-8', 'replace')[:500])
    print(r.stderr.decode('utf-8', 'replace')[:500])

print('\n=== push ===')
r = subprocess.run([GIT, 'push', 'origin', 'main'], capture_output=True, env=env)
print('push rc =', r.returncode)
print(r.stdout.decode('utf-8', 'replace'))
print(r.stderr.decode('utf-8', 'replace'))
