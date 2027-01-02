#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NAV82_RELEASE_2.3.0 — версия 2.3.0 (SW v2036), HANDOFF, notes.

Шаги:
  1. version.json — 2.2.10 -> 2.2.11, released, notes
  2. web/sw.js    — v2035-nav82 -> v2036-nav82
  3. HANDOFF.md   — строка версии, счётчик тестов, секция «Что сделано в 2.2.11»

Запуск: python apply-release-2.3.0.py   (скрипт лежит в корне репо)
Повторный запуск безопасен: уже сделанное пропускается.

После скрипта:  node tools/build_assets.mjs   (пересобрать бандл с новой версией)
                npm run verify:web && npx playwright test
                затем коммит, push, тег v2.2.11
"""
import base64
import io
import json
import os
import re
import sys

REP = os.path.dirname(os.path.abspath(__file__))
R = json.loads(base64.b64decode("ewogICJ2ZXJzaW9uX29sZCI6ICIyLjIuMTAiLAogICJ2ZXJzaW9uX25ldyI6ICIyLjMuMCIsCiAgInJlbGVhc2VkIjogIjIwMjctMDEtMDIiLAogICJyZWxlYXNlZF9vbGQiOiAiMjAyNy0wMS0wMSIsCiAgInN3X29sZCI6ICJ2MjAzNS1uYXY4MiIsCiAgInN3X25ldyI6ICJ2MjAzNi1uYXY4MiIsCiAgInRlc3RzX2NvdW50IjogIjM4LzM4IiwKICAibm90ZXMiOiAi0KHRgtGA0LDQvdC40YbQsCDQviDQv9GA0LjQu9C+0LbQtdC90LjQuDog0LrRgNCw0YLQutC40Lkg0L7QsdC30L7RgCDQstC+0LfQvNC+0LbQvdC+0YHRgtC10Lkg0Lgg0YHRgdGL0LvQutC4INC90LAg0LLQtdCxLdCy0LXRgNGB0LjRjiDQuCBBUEsuINCSINC90LDRgdGC0YDQvtC50LrQsNGFINC+0LTQuNC9IFFSLdC60L7QtCDQstC80LXRgdGC0L4g0LTQstGD0YUg4oCUINCy0LXQtNGR0YIg0L3QsCDRjdGC0YMg0YHRgtGA0LDQvdC40YbRgy4g0JvQtdC90LTQuNC90LMg0LDQutGC0YPQsNC70LjQt9C40YDQvtCy0LDQvTog0KLRgNC40L7QtNGMINC/0L7RgdGC0L3QsNGPINC4INGG0LLQtdGC0L3QsNGPLCDQntC60YLQvtC40YUg0YEg0LDRg9C00LjQviwg0YDQsNC00LjQviDQktCV0KDQkCwg0YHQu9Cw0LLRj9C90YHQutC40LUg0YjRgNC40YTRgtGLOyDRgdGB0YvQu9C60Lgg0L/QtdGA0LXQstC10LTQtdC90Ysg0L3QsCBib2dvc2x1emhlbmllLmxheWVyby5hcHAuIiwKICAiaGFuZG9mZl9zZWN0aW9uIjogWwogICAgIiMjINCn0YLQviDRgdC00LXQu9Cw0L3QviDQsiAyLjMuMCAoMDIuMDEuMjAyNykiLAogICAgIiIsCiAgICAiKirQodGC0YDQsNC90LjRhtCwINC+INC/0YDQuNC70L7QttC10L3QuNC4ICsg0L7QtNC40L0gUVIt0LrQvtC0INCyINC90LDRgdGC0YDQvtC50LrQsNGFLioqIiwKICAgICIiLAogICAgIjEuICoq0JvQtdC90LTQuNC90LMgwqvQniDQv9GA0LjQu9C+0LbQtdC90LjQuMK7KiogKGB3ZWIvbGFuZGluZy5odG1sYCk6INCw0LrRgtGD0LDQu9C40LfQuNGA0L7QstCw0L0g4oCUIiwKICAgICIgICDQtNC+0LHQsNCy0LvQtdC90Ysg0KLRgNC40L7QtNGMINC/0L7RgdGC0L3QsNGPINC4INGG0LLQtdGC0L3QsNGPLCDQntC60YLQvtC40YUg0YEg0LDRg9C00LjQviwg0YDQsNC00LjQviDQktCV0KDQkCDQuCIsCiAgICAiICAg0YHQu9Cw0LLRj9C90YHQutC40LUg0YjRgNC40YTRgtGLOyDRgdC10LrRhtC40Y8gwqvQp9GC0L4g0L/QvtGP0LLQuNGC0YHRjyDQtNCw0LvRjNGI0LXCuyDQt9Cw0LzQtdC90LXQvdCwINC90LAgwqvQp9GC0L4iLAogICAgIiAgINC00L7QsdCw0LLQu9C10L3QviDQvdC10LTQsNCy0L3QvsK7OyDRg9Cx0YDQsNC90LAg0YPRgdGC0LDRgNC10LLRiNCw0Y8g0LLQtdGA0YHQuNGPINC40Lcg0YjQsNC/0LrQuDsg0LLRgdC1INGB0YHRi9C70LrQuCDQvdCwIiwKICAgICIgICDRgdGC0LDRgNGL0Lkg0LDQtNGA0LXRgSBib2dvc2x1emhlbmllLm5ldGxpZnkuYXBwINC30LDQvNC10L3QtdC90Ysg0L3QsCIsCiAgICAiICAgYm9nb3NsdXpoZW5pZS5sYXllcm8uYXBwICjQt9Cw0L/QsNGB0L3QvtC5INCw0LTRgNC10YEg4oCUIEdpdEh1YiBQYWdlcyDigJQg0YPQutCw0LfQsNC9INC90LAiLAogICAgIiAgINGB0LDQvNC+0Lkg0YHRgtGA0LDQvdC40YbQtSkuIiwKICAgICIyLiAqKtCe0LTQuNC9IFFSLdC60L7QtCDQsiDQvdCw0YHRgtGA0L7QudC60LDRhSoqIChgc3JjL3BhdGNoZXMvcXItbGlua3MubWpzYCk6INCy0LzQtdGB0YLQviDQtNCy0YPRhSIsCiAgICAiICAgUVIt0LrQvtC00L7QsiAoQVBLINGBIEdpdEh1YiDQuCDQstC10LEt0LLQtdGA0YHQuNGPKSDigJQg0L7QtNC40L0sINCy0LXQtNGD0YnQuNC5INC90LAg0YHRgtGA0LDQvdC40YbRgyDQviIsCiAgICAiICAg0L/RgNC40LvQvtC20LXQvdC40LggKGh0dHBzOi8vYm9nb3NsdXpoZW5pZS5sYXllcm8uYXBwL2xhbmRpbmcuaHRtbCk6INGC0LDQvCDQutGA0LDRgtC60L4iLAogICAgIiAgINC+INCy0L7Qt9C80L7QttC90L7RgdGC0Y/RhSDQuCDQutC90L7Qv9C60LggwqvQn9C+0LvRjNC30L7QstCw0YLRjNGB0Y8g0LIg0LHRgNCw0YPQt9C10YDQtcK7INC4IMKr0KHQutCw0YfQsNGC0YwgQVBLwrsuIiwKICAgICIgICDQn9Cw0YLRhyDQt9Cw0LzQtdC90Y/QtdGCINCx0LvQvtC6IHFyLWdyaWQgKNC00LLQtSDQutCw0YDRgtC+0YfQutC4KSDQvdCwINC+0LTQvdGDINC60LDRgNGC0L7Rh9C60YMgwqvQniIsCiAgICAiICAg0L/RgNC40LvQvtC20LXQvdC40LjCuzsg0LzQsNGA0LrQtdGAINC/0LDRgtGH0LAg0YLQtdC/0LXRgNGMIElORk9fUVJfTUFSS0VSIChiYXNlNjQg0L3QvtCy0L7QuSIsCiAgICAiICAg0LrQsNGA0YLQuNC90LrQuCkuIGB3ZWIvaW5zdGFsbC5odG1sYCDRgtC+0LbQtSDQv9C10YDQtdCy0LXQtNGR0L0g0L3QsCDQsNC60YLRg9Cw0LvRjNC90YvQuSDQsNC00YDQtdGBLiIsCiAgICAiMy4gKirQotC10YHRgioqOiDQtNC+0LHQsNCy0LvQtdC9INGC0LXRgdGCIMKr0LIg0L3QsNGB0YLRgNC+0LnQutCw0YUg0L7QtNC40L0gUVIt0LrQvtC0INCy0LXQtNGR0YIg0L3QsCDRgdGC0YDQsNC90LjRhtGDINC+IiwKICAgICIgICDQv9GA0LjQu9C+0LbQtdC90LjQuMK7IOKAlCDQvtC00LjQvSAucXItaW1nINGBIGFsdCDCq1FSLdC60L7QtDog0YHRgtGA0LDQvdC40YbQsCDQviDQv9GA0LjQu9C+0LbQtdC90LjQuMK7LCIsCiAgICAiICAg0L/QvtC00L/QuNGB0Lgg0LrQsNGA0YLQvtGH0LrQuCDQuCDQv9C+0LTRgdC60LDQt9C60LguIiwKICAgICI0LiAqKtCi0LXRgdGCIMKr0KLRgNC+0L/QsNGA0Lgg0LTQvdGPwrsqKjog0YTQuNC60YHQuNGA0L7QstCw0L3QvdC+0LUg0L7QttC40LTQsNC90LjQtSA5MDAg0LzRgSDQv9C+0YHQu9C1INC60LvQuNC60LAg0L/QviIsCiAgICAiICAg0YLRgNC+0L/QsNGA0Y4g0LfQsNC80LXQvdC10L3QviDQvdCwIHdhaXRGb3JGdW5jdGlvbiAo0L7QttC40LTQsNC90LjQtSDRhNCw0LrRgtC40YfQtdGB0LrQvtCz0L4g0LfQsNCy0LXRgNGI0LXQvdC40Y8iLAogICAgIiAgIHNtb290aC3Qv9C+0LTRgtGP0LbQutC4INC6INCy0LXRgNGF0YMsINC60LDQuiDRg9C20LUg0YHQtNC10LvQsNC90L4g0LTQu9GPINGC0LXRgdGC0LAgwqvQk9C70LDRgcK7INCyIDIuMi4xMCkg4oCUIiwKICAgICIgICDRg9Cx0YDQsNC9IGZsYWt5INC90LAg0LzQtdC00LvQtdC90L3Ri9GFINC+0LrRgNGD0LbQtdC90LjRj9GFLiIKICBdCn0K").decode("utf-8"))


def step(n, text):
    print("[release %d] %s" % (n, text))


def rep(path, old, new):
    full = os.path.join(REP, path)
    s = io.open(full, encoding="utf-8").read()
    if new in s and old not in s:
        return False
    if s.count(old) != 1:
        sys.exit("[ОШИБКА] %s: ожидался один фрагмент, найдено %d" % (path, s.count(old)))
    io.open(full, "w", encoding="utf-8", newline="").write(s.replace(old, new))
    return True


def main():
    # 1. version.json
    full = os.path.join(REP, "version.json")
    s = io.open(full, encoding="utf-8").read()
    if R["version_new"] in s:
        step(1, "version.json — уже %s, пропускаю" % R["version_new"])
    else:
        s = s.replace('"version": "%s"' % R["version_old"], '"version": "%s"' % R["version_new"])
        s = s.replace('"released": "%s"' % R["released_old"], '"released": "%s"' % R["released"])
        s = re.sub(r'"notes": "[^"]*",', '"notes": "%s",' % R["notes"], s, count=1)
        io.open(full, "w", encoding="utf-8", newline="").write(s)
        step(1, "version.json — %s" % R["version_new"])

    # 2. sw.js
    if rep("web/sw.js", "const VERSION = '%s';" % R["sw_old"],
            "const VERSION = '%s';" % R["sw_new"]):
        step(2, "web/sw.js — %s" % R["sw_new"])
    else:
        step(2, "web/sw.js — уже %s, пропускаю" % R["sw_new"])

    # 3. HANDOFF.md
    rep("HANDOFF.md",
        "- Версия: **%s** (SW `%s`), тег `v%s`, релиз APK собирается GitHub Actions." % (R["version_old"], R["sw_old"], R["version_old"]),
        "- Версия: **%s** (SW `%s`), тег `v%s`, релиз APK собирается GitHub Actions." % (R["version_new"], R["sw_new"], R["version_new"]))
    rep("HANDOFF.md",
        "- `node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**36/36**).",
        "- `node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**%s**)." % R["tests_count"])
    full = os.path.join(REP, "HANDOFF.md")
    s = io.open(full, encoding="utf-8").read()
    section = "\n".join(R["handoff_section"]) + "\n\n"
    anchor = "## Что сделано в 2.2.10 (01.01.2027)"
    if "Что сделано в 2.3.0" in s:
        step(3, "HANDOFF.md — секция 2.3.0 уже есть, пропускаю")
    elif anchor not in s:
        sys.exit("[ОШИБКА] HANDOFF.md: не найден якорь секции 2.2.10")
    else:
        io.open(full, "w", encoding="utf-8", newline="").write(s.replace(anchor, section + anchor))
        step(3, "HANDOFF.md — секция 2.3.0 вставлена")

    print()
    print("Готово. Дальше:")
    print("  node tools/build_assets.mjs")
    print("  npm run verify:web && npx playwright test")
    print("  git add -A && git commit -m \"build: 2.3.0 assets\" && git push")
    print("  git tag v2.3.0 && git push origin v2.3.0")


main()
