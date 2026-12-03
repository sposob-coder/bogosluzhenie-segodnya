import subprocess, os

GIT = r"C:\Program Files\Git\cmd\git.exe"
REPO = r"D:\Koda Desktop\BoSe"

def run(args):
    p = subprocess.run(args, cwd=REPO, capture_output=True, text=True, encoding="utf-8")
    print("$", " ".join(args))
    if p.stdout.strip():
        print(p.stdout)
    if p.stderr.strip():
        print("STDERR:", p.stderr)
    print("---")

run([GIT, "status", "--short"])
run([GIT, "log", "--oneline", "-5"])
run([GIT, "remote", "-v"])
run([GIT, "config", "--get", "user.name"])
run([GIT, "config", "--get", "user.email"])

# секреты в коммите?
tracked = subprocess.run([GIT, "ls-files"], cwd=REPO, capture_output=True, text=True, encoding="utf-8").stdout.splitlines()
for s in ["release-keystore.jks", "keystore-info.txt"]:
    print("tracked?", s, s in tracked)

apk = os.path.join(REPO, "out", "bogosluzhenie_segodnya_v1.1.apk")
print("APK exists:", os.path.exists(apk), "size:", os.path.getsize(apk) if os.path.exists(apk) else "-")
