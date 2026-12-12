#!/usr/bin/env python3
"""Live E2E for /join against the real mock API.

Usage (from the repo root):
  APP_URL=http://<wsl-ip>:3000 npm run qa:join
  SKIP_SHOTS=1 APP_URL=... npm run qa:join   # behavior only, keep committed PNGs

Env:
  APP_URL   URL loaded by Chrome          (default http://localhost:3000)
  API_URL   mock API used by this script  (default http://localhost:4001)
  CDP_URL   existing Chrome CDP endpoint  (default http://127.0.0.1:9227)
  QA_SHOTS_DIR  screenshot output dir     (default docs/qa-screenshots/08-join)
  SKIP_SHOTS=1  skip screenshot capture and dimension checks

Requires Python Playwright + a CDP-reachable Chrome. When Chrome runs on
Windows and this script runs in WSL, APP_URL must be the WSL IP.
"""

import json
import os
import struct
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
APP = os.environ.get("APP_URL", "http://localhost:3000").rstrip("/")
API = os.environ.get("API_URL", "http://localhost:4001").rstrip("/")
CDP = os.environ.get("CDP_URL", "http://127.0.0.1:9227")
OUT = Path(os.environ.get("QA_SHOTS_DIR", str(ROOT / "docs/qa-screenshots/08-join")))
SKIP_SHOTS = os.environ.get("SKIP_SHOTS") == "1"

results = []
fails = []


def check(name, cond, detail=""):
    ok = bool(cond)
    results.append({"name": name, "ok": ok, "detail": detail})
    if not ok:
        fails.append({"name": name, "detail": detail})
    print(("PASS " if ok else "FAIL ") + name + (" :: " + str(detail) if detail else ""))


def api(method, path, body=None, token=None):
    data = None if body is None else json.dumps(body).encode()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(API + path, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        raw = e.read()
        return e.code, (json.loads(raw) if raw else {})


def create_trip(family_name):
    body = {
        "familyName": family_name,
        "member": {"displayName": "Ayah", "role": "ayah", "ageGroup": "ADULT"},
        "members": [
            {"displayName": "Ibu", "role": "ibu", "ageGroup": "ADULT"},
            {"displayName": "Anak", "role": "anak", "ageGroup": "KID"},
        ],
        "origin": {"name": "Jakarta"},
        "destination": {"name": "Lembang"},
        "departureAt": "2026-12-13T06:00:00Z",
        "checkoutAt": "2026-12-14T11:00:00Z",
        "vehicleType": "MPV",
    }
    status, data = api("POST", "/api/trips", body)
    assert status == 201, (status, data)
    return {
        "tripId": data["tripId"],
        "code": data["code"],
        "token": data["token"],
        "members": {m["displayName"]: m for m in data["members"]},
    }


class Ctx:
    def __init__(self, browser, name):
        self.name = name
        self.console_errors = []
        self.page_errors = []
        self.requests = []
        self.responses = []
        self.context = browser.new_context(
            viewport={"width": 360, "height": 740},
            device_scale_factor=2,
            is_mobile=True,
            has_touch=True,
        )
        self.page = self.context.new_page()
        self.page.on(
            "console",
            lambda m: self.console_errors.append(m.text) if m.type == "error" else None,
        )
        self.page.on("pageerror", lambda e: self.page_errors.append(str(e)))
        self.page.on("request", lambda r: self.requests.append(r))
        self.page.on("response", lambda r: self.responses.append(r))

    def errors(self):
        return {"console": list(self.console_errors), "page": list(self.page_errors)}

    def close(self):
        self.context.close()


def session_of(page):
    raw = page.evaluate("localStorage.getItem('pb.session')")
    return raw, (json.loads(raw) if raw else None)


def slots(page):
    return page.evaluate(
        "() => [...document.querySelectorAll('[data-slot=\"input-otp-slot\"]')].map(e => e.textContent).join('')"
    )


def paste_code(page, code):
    page.evaluate(
        """(code) => {
          const input = document.querySelector('input#join-code');
          input.focus();
          const dt = new DataTransfer();
          dt.setData('text/plain', code);
          input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
        }""",
        code,
    )


def join_as(page, name):
    page.locator('label:has-text("%s")' % name).first.click()
    page.get_by_role("button", name="Join Trip").click()


def wait_path(page, path, timeout=12000):
    page.wait_for_function("(p) => location.pathname === p", arg=path, timeout=timeout)


def join_response(ctx):
    for r in reversed(ctx.responses):
        if r.url.rstrip("/").endswith("/api/trips/join"):
            return r
    return None


def verify_png(path):
    data = path.read_bytes()
    width, height = struct.unpack(">II", data[16:24])
    return {
        "path": str(path),
        "bytes": len(data),
        "width": width,
        "height": height,
        "ok": len(data) > 5120 and (width, height) == (720, 1480),
    }


def capture(page, name):
    path = OUT / name
    page.screenshot(path=str(path))
    info = verify_png(path)
    check("shot %s 720x1480 >5KB" % name, info["ok"], info)
    return info


def main():
    with sync_playwright() as p:
        try:
            browser = p.chromium.connect_over_cdp(CDP)
        except Exception as e:  # noqa: BLE001 - a clear setup failure is the point
            print("Cannot reach CDP %s: %s" % (CDP, e))
            print("Start Chrome with --remote-debugging-port=9227, then retry.")
            sys.exit(2)

        # ---- Test 2a: DRAFT -> /plan (ADULT) -------------------------------
        t1 = create_trip("Uji Draf")
        print("TRIP1", t1["tripId"], t1["code"], list(t1["members"]))

        c = Ctx(browser, "2a")
        try:
            c.page.goto(APP + "/join?join=" + t1["code"], wait_until="domcontentloaded")
            c.page.get_by_role("heading", name="Who are you in this family?").wait_for(timeout=12000)
            body = c.page.locator("body").inner_text()
            check("2a Step 1 of 8", "Step 1 of 8" in body)
            setup_before = c.page.evaluate("localStorage.getItem('pb.setup')")
            join_as(c.page, "Ibu")
            wait_path(c.page, "/plan")
            resp = join_response(c)
            check("2a POST /join 200", resp is not None and resp.status == 200,
                  None if resp is None else resp.status)
            check("2a POST body",
                  resp is not None and resp.request.post_data_json == {
                      "code": t1["code"], "memberId": t1["members"]["Ibu"]["id"]},
                  None if resp is None else resp.request.post_data_json)
            raw, sess = session_of(c.page)
            check("2a session 3 keys",
                  sess is not None and sorted(sess.keys()) == ["code", "token", "tripId"], raw)
            check("2a session code", sess is not None and sess["code"] == t1["code"])
            check("2a session trip", sess is not None and sess["tripId"] == t1["tripId"])
            check("2a pb.setup untouched",
                  setup_before is None and c.page.evaluate("localStorage.getItem('pb.setup')") is None)
            check("2a url /plan", c.page.evaluate("location.pathname") == "/plan")
            check("2a 0 console/page errors",
                  not c.page_errors and not c.console_errors, c.errors())
        except Exception as e:  # noqa: BLE001 - report, keep the other cases running
            check("2a completed", False, repr(e))
        finally:
            c.close()

        # ---- Test 2b: DRAFT KID -> /kid -----------------------------------
        c = Ctx(browser, "2b")
        try:
            c.page.goto(APP + "/join?join=" + t1["code"], wait_until="domcontentloaded")
            c.page.get_by_role("heading", name="Who are you in this family?").wait_for(timeout=12000)
            join_as(c.page, "Anak")
            wait_path(c.page, "/kid")
            resp = join_response(c)
            check("2b POST /join 200", resp is not None and resp.status == 200)
            check("2b url /kid", c.page.evaluate("location.pathname") == "/kid")
            check("2b 0 console/page errors",
                  not c.page_errors and not c.console_errors, c.errors())
        except Exception as e:  # noqa: BLE001
            check("2b completed", False, repr(e))
        finally:
            c.close()

        # ---- Test 2c: COMPLETED -> /debrief (ADULT) ------------------------
        status, patch = api("PATCH", "/api/trips/%s/phase" % t1["tripId"],
                            {"to": "COMPLETED"}, t1["token"])
        check("2c PATCH phase COMPLETED 200",
              status == 200 and patch.get("phase") == "COMPLETED", [status, patch])
        c = Ctx(browser, "2c")
        try:
            c.page.goto(APP + "/join?join=" + t1["code"], wait_until="domcontentloaded")
            c.page.get_by_role("heading", name="Who are you in this family?").wait_for(timeout=12000)
            body = c.page.locator("body").inner_text()
            check("2c Step 8 of 8", "Step 8 of 8" in body)
            setup_before = c.page.evaluate("localStorage.getItem('pb.setup')")
            join_as(c.page, "Ibu")
            wait_path(c.page, "/debrief")
            resp = join_response(c)
            check("2c POST /join 200", resp is not None and resp.status == 200)
            raw, sess = session_of(c.page)
            check("2c session 3 keys",
                  sess is not None and sorted(sess.keys()) == ["code", "token", "tripId"], raw)
            check("2c pb.setup untouched",
                  setup_before is None and c.page.evaluate("localStorage.getItem('pb.setup')") is None)
            check("2c url /debrief", c.page.evaluate("location.pathname") == "/debrief")
            check("2c 0 console/page errors",
                  not c.page_errors and not c.console_errors, c.errors())
        except Exception as e:  # noqa: BLE001
            check("2c completed", False, repr(e))
        finally:
            c.close()

        # ---- Test 3: Host <-> Spouse, two isolated contexts ----------------
        t2 = create_trip("Uji Host")
        print("TRIP2", t2["tripId"], t2["code"], list(t2["members"]))
        host = Ctx(browser, "host")
        spouse = Ctx(browser, "spouse")
        try:
            host.page.goto(APP + "/", wait_until="domcontentloaded")
            host.page.evaluate(
                """(s) => localStorage.setItem('pb.session', JSON.stringify(s))""",
                {"tripId": t2["tripId"], "code": t2["code"], "token": t2["token"]},
            )
            host.page.goto(APP + "/connect", wait_until="domcontentloaded")
            host.page.locator('[data-testid="family-code"]').wait_for(timeout=12000)
            code_text = host.page.locator('[data-testid="family-code"]').inner_text()
            check("3 host family code shown",
                  t2["code"] in code_text.replace(" ", "").replace("•", ""), code_text)
            share = host.page.get_by_role("button", name="Share link")
            check("3 host share-link button enabled", share.is_enabled())
            host_body = host.page.locator("body").inner_text()
            check("3 host roster names",
                  all(n in host_body for n in ["Ayah", "Ibu", "Anak"]))
            sse = [r for r in host.responses if "/events" in r.url]
            deadline = time.time() + 8
            while not sse and time.time() < deadline:
                host.page.wait_for_timeout(250)
                sse = [r for r in host.responses if "/events" in r.url]
            check("3 host SSE 200", bool(sse) and sse[0].status == 200,
                  None if not sse else sse[0].status)

            join_url = APP + "/join?join=" + t2["code"]
            spouse.page.goto(join_url, wait_until="domcontentloaded")
            spouse.page.get_by_role("heading", name="Who are you in this family?").wait_for(timeout=12000)
            check("3 spouse OTP autofill", slots(spouse.page) == t2["code"], slots(spouse.page))
            by_code = [r for r in spouse.requests if "/by-code/" in r.url]
            check("3 spouse exactly 1 by-code GET", len(by_code) == 1,
                  [r.url for r in by_code])
            join_as(spouse.page, "Ibu")
            wait_path(spouse.page, "/plan")
            raw, sess = session_of(spouse.page)
            check("3 spouse /plan", spouse.page.evaluate("location.pathname") == "/plan")
            check("3 spouse session 3 keys",
                  sess is not None and sorted(sess.keys()) == ["code", "token", "tripId"], raw)
            check("3 spouse 0 console/page errors",
                  not spouse.page_errors and not spouse.console_errors, spouse.errors())

            # The mock emits `member.joined`; /connect refreshes its roster.
            host.page.get_by_text("2 of 3 joined").wait_for(timeout=8000)
            check("3 host live roster 2 of 3",
                  "2 of 3 joined" in host.page.locator("body").inner_text())
            check("3 host still /connect", host.page.evaluate("location.pathname") == "/connect")
            check("3 host connection intact",
                  not host.page_errors and not host.console_errors
                  and host.page.locator('[data-testid="family-code"]').is_visible(),
                  host.errors())
        except Exception as e:  # noqa: BLE001
            check("3 completed", False, repr(e))
        finally:
            host.close()
            spouse.close()

        # ---- Screenshots on the same build --------------------------------
        if SKIP_SHOTS:
            print("SKIP shots")
        else:
            OUT.mkdir(parents=True, exist_ok=True)
            shot = Ctx(browser, "shots")
            try:
                shot.page.goto(APP + "/join", wait_until="domcontentloaded")
                shot.page.get_by_role("textbox", name="6-digit trip code").wait_for(timeout=12000)
                shot.page.wait_for_timeout(400)
                capture(shot.page, "06-empty-default.png")
                check("shot 06 slots empty", slots(shot.page) == "")

                shot.page.goto(APP + "/join?join=" + t2["code"], wait_until="domcontentloaded")
                shot.page.get_by_role("heading", name="Who are you in this family?").wait_for(timeout=12000)
                shot.page.locator('label:has-text("Ibu")').first.click()
                shot.page.wait_for_timeout(250)
                capture(shot.page, "01-ideal-en.png")
                check("shot 01 checked",
                      shot.page.locator('input[name="join-member"]:checked').count() == 1)

                shot.page.goto(APP + "/join", wait_until="domcontentloaded")
                shot.page.evaluate("localStorage.setItem('pb.lang','id')")
                shot.page.goto(APP + "/join?join=" + t2["code"], wait_until="domcontentloaded")
                shot.page.get_by_role("heading", name="Siapa kamu di keluarga ini?").wait_for(timeout=12000)
                shot.page.locator('label:has-text("Ibu")').first.click()
                shot.page.wait_for_timeout(250)
                capture(shot.page, "02-ideal-id.png")
                check("shot 02 lang id",
                      "Langkah 1 dari 8" in shot.page.locator("body").inner_text())

                shot.page.evaluate("localStorage.setItem('pb.lang','en')")
                shot.page.goto(APP + "/join", wait_until="domcontentloaded")
                pending = []
                shot.page.route("**/api/trips/by-code/**", lambda route: pending.append(route))
                paste_code(shot.page, t2["code"])
                shot.page.locator('[data-slot="skeleton"]').first.wait_for(timeout=5000)
                shot.page.wait_for_timeout(200)
                capture(shot.page, "03-loading-skeleton.png")
                check("shot 03 skeletons", shot.page.locator('[data-slot="skeleton"]').count() == 3)
                for route in pending:
                    route.continue_()
                shot.page.get_by_role("heading", name="Who are you in this family?").wait_for(timeout=12000)
                shot.page.unroute("**/api/trips/by-code/**")

                shot.page.goto(APP + "/join?join=004821", wait_until="domcontentloaded")
                shot.page.locator("#join-code-error").wait_for(timeout=12000)
                shot.page.wait_for_timeout(250)
                a11y = shot.page.evaluate(
                    """() => {
                      const input = document.querySelector('input#join-code');
                      const group = document.querySelector('[data-slot="input-otp-group"]');
                      return {
                        id: input && input.id,
                        invalid: input && input.getAttribute('aria-invalid'),
                        describedBy: input && input.getAttribute('aria-describedby'),
                        focused: document.activeElement === input,
                        selectionStart: input && input.selectionStart,
                        groupAriaHidden: group && group.getAttribute('aria-hidden'),
                        groupContainsInput: !!(group && input && group.contains(input)),
                        slots: [...document.querySelectorAll('[data-slot="input-otp-slot"]')].map(e => e.textContent).join(''),
                      };
                    }"""
                )
                capture(shot.page, "04-code-not-found-error.png")
                check("04 aria-hidden group does not own input",
                      a11y["groupAriaHidden"] == "true" and not a11y["groupContainsInput"])
                check("04 input exposed + invalid semantics",
                      a11y["id"] == "join-code" and a11y["invalid"] == "true"
                      and a11y["describedBy"] == "join-code-error"
                      and a11y["focused"] and a11y["selectionStart"] == 0, a11y)
                check("04 digits kept", a11y["slots"] == "004821", a11y["slots"])
                check("04 one accessible textbox",
                      shot.page.get_by_role("textbox", name="6-digit trip code").count() == 1)
                bad_4xx = [(r.url, r.status) for r in shot.responses if r.status >= 400]
                expected = [u for u, s in bad_4xx if "/by-code/004821" in u and s == 404]
                check("04 only expected CODE_NOT_FOUND 404",
                      len(bad_4xx) == len(expected) and len(expected) >= 1, bad_4xx)
                unexpected = [m for m in shot.console_errors if "404" not in m]
                check("04 0 unexpected console/page errors",
                      not shot.page_errors and not unexpected,
                      {"console": unexpected, "page": shot.page_errors})

                shot.page.evaluate("localStorage.setItem('pb.lang','en')")
                shot.context.add_init_script(
                    "Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get() { return false; } });"
                )
                req_mark = len(shot.requests)
                shot.page.goto(APP + "/join?join=" + t2["code"], wait_until="domcontentloaded")
                shot.page.get_by_text("Connect to the internet to join this trip.").wait_for(timeout=12000)
                shot.page.wait_for_timeout(300)
                capture(shot.page, "05-offline-prefilled.png")
                new_by_code = [r for r in shot.requests[req_mark:] if "/by-code/" in r.url]
                check("05 navigator offline", shot.page.evaluate("navigator.onLine") is False)
                check("05 offline 0 lookup", len(new_by_code) == 0, [r.url for r in new_by_code])
                check("05 offline digits", slots(shot.page) == t2["code"], slots(shot.page))
                check("05 CTA disabled",
                      shot.page.get_by_role("button", name="Join Trip").is_disabled())
            finally:
                shot.close()

        # CDP-attached browser: leave it open; only our contexts are closed.
    print("RESULT_JSON " + json.dumps({"fails": fails, "count": len(results)}))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
