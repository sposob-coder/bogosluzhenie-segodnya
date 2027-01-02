#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NAV82_FIX_DUP_2.3.0 — удаляет дубликаты теста «в настройках один QR-код ведёт
на страницу о приложении» в tests/smoke.spec.mjs (дубль добавился из-за
повторных запусков apply-скрипта). Оставляет одну копию. Идемпотентен.

Запуск: python apply-fix-dup-2.3.0.py   (из корня репо)
Дальше: node tools/build_assets.mjs && npm run verify:web && npx playwright test
"""
import base64
import io
import os
import sys

REP = os.path.dirname(os.path.abspath(__file__))
BODY = base64.b64decode("dGVzdCgn0LIg0L3QsNGB0YLRgNC+0LnQutCw0YUg0L7QtNC40L0gUVIt0LrQvtC0INCy0LXQtNGR0YIg0L3QsCDRgdGC0YDQsNC90LjRhtGDINC+INC/0YDQuNC70L7QttC10L3QuNC4JywgYXN5bmMgKHsgcGFnZSB9KSA9PiB7CiAgYXdhaXQgZ290b0NoaXRhKHBhZ2UpOwogIGF3YWl0IHBhZ2UubG9jYXRvcignLnRvcGJhci1tZW51JykuY2xpY2soKTsKICBhd2FpdCBwYWdlLmxvY2F0b3IoJy5tZW51LWl0ZW0nLCB7IGhhc1RleHQ6ICfQndCw0YHRgtGA0L7QudC60LgnIH0pLmZpcnN0KCkuY2xpY2soKTsKICBjb25zdCBwb3B1cCA9IHBhZ2UubG9jYXRvcignLnNldHRpbmdzLXBvcHVwJyk7CiAgYXdhaXQgZXhwZWN0KHBvcHVwKS50b0JlVmlzaWJsZSgpOwogIGNvbnN0IHFyID0gcG9wdXAubG9jYXRvcignLnFyLWltZycpOwogIGF3YWl0IGV4cGVjdChxcikudG9IYXZlQ291bnQoMSk7CiAgYXdhaXQgZXhwZWN0KHFyKS50b0hhdmVBdHRyaWJ1dGUoJ2FsdCcsICdRUi3QutC+0LQ6INGB0YLRgNCw0L3QuNGG0LAg0L4g0L/RgNC40LvQvtC20LXQvdC40LgnKTsKICBjb25zdCBzcmMgPSBhd2FpdCBxci5nZXRBdHRyaWJ1dGUoJ3NyYycpOwogIGV4cGVjdChzcmMuc3RhcnRzV2l0aCgnZGF0YTppbWFnZS9wbmc7YmFzZTY0LCcpKS50b0JlKHRydWUpOwogIGF3YWl0IGV4cGVjdChwb3B1cC5sb2NhdG9yKCcucXItY2FwJykpLnRvSGF2ZVRleHQoJ9CeINC/0YDQuNC70L7QttC10L3QuNC4Jyk7CiAgYXdhaXQgZXhwZWN0KHBvcHVwLmxvY2F0b3IoJy5xci1oaW50JykpLnRvSGF2ZVRleHQoJ9CS0L7Qt9C80L7QttC90L7RgdGC0Lgg0Lgg0YPRgdGC0LDQvdC+0LLQutCwJyk7CiAgYXdhaXQgZXhwZWN0KHBvcHVwLmxvY2F0b3IoJy5zZXR0aW5ncy1ub3RlJykuZmlsdGVyKHsgaGFzVGV4dDogJ1FSLdC60L7QtCcgfSkpLnRvQ29udGFpblRleHQoJ9GB0YLRgNCw0L3QuNGG0LAg0L4g0L/RgNC40LvQvtC20LXQvdC40LgnKTsKfSk7").decode("utf-8")

full = os.path.join(REP, "tests/smoke.spec.mjs")
s = io.open(full, encoding="utf-8").read()
n = s.count(BODY)
if n == 0:
    print("[ОШИБКА] тест не найден в точном виде — пришлите строки 200-260 файла tests/smoke.spec.mjs")
    sys.exit(1)
if n == 1:
    print("[step] дублей нет (1 копия) — ничего не делаю")
    sys.exit(0)
idx = s.find(BODY)
after = s[idx + len(BODY):]
removed = after.count(BODY)
io.open(full, "w", encoding="utf-8", newline="").write(s[:idx + len(BODY)] + after.replace(BODY, ""))
print("[step] удалено дублей QR-теста: %d (осталась 1 копия)" % removed)
print("Дальше: node tools/build_assets.mjs && npm run verify:web && npx playwright test (38 passed)")
