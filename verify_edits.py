import zipfile, os

APK = r"D:\Koda Desktop\BoSe\out\bogosluzhenie_segodnya_v1.1.apk"

checks = {
    "cal_button": "КАЛЕНДАРЬ",
    "close_btn": "Закрыть",
    "audio_block": "/assets/pravilo-fotiy.m4a",
}

with zipfile.ZipFile(APK, "r") as z:
    info = z.namelist()

    js = [f for f in info if "index-" in f and f.endswith(".js")]
    print("JS bundles:", js)

    for jf in js:
        print(f"\n--- Checking {jf} ---")
        data = z.read(jf).decode("utf-8", errors="replace")
        for name, marker in checks.items():
            found = marker in data
            print(f"  {name} ({marker}): {'OK' if found else 'MISSING'}")

    # Check sw.js version
    print("\n--- sw.js ---")
    sw = z.read("assets/public/sw.js").decode("utf-8", errors="replace")
    for v in ["v53", "v54"]:
        print(f"  version {v}: {'OK' if v in sw else 'MISSING'}")

    # m4a
    print(f"\n--- m4a ---")
    m4a = [f for f in info if "pravilo-fotiy" in f]
    print("m4a:", m4a)
    for m in m4a:
        gi = z.getinfo(m)
        print(f"  {m}: {gi.file_size} bytes, comp_type={gi.compress_type}")
