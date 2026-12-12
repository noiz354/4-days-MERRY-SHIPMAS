#!/usr/bin/env python3
"""Live E2E for brief 10c — /trip Alert Level 1/2/3 + Demo Controls drawer.

Usage (from the repo root):
  APP_URL=http://<wsl-ip>:3917 npm run qa:alerts

Env: APP_URL, API_URL, CDP_URL, QA_SHOTS_DIR (default docs/qa-screenshots/10c-trip-alerts-demo).
Requires Python Playwright + a CDP-reachable Chrome at 360x740 DPR 2.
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
APP = os.environ.get("APP_URL", "http://localhost:3917").rstrip("/")
API = os.environ.get("API_URL", "http://localhost:4001").rstrip("/")
CDP = os.environ.get("CDP_URL", "http://127.0.0.1:9227")
OUT = Path(
    os.environ.get("QA_SHOTS_DIR", str(ROOT / "docs/qa-screenshots/10c-trip-alerts-demo"))
)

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


AUDIO_PROBE = """
(() => {
  window.__pbAudio = { contexts: 0, oscillators: 0, started: 0 };
  const Orig = window.AudioContext || window.webkitAudioContext;
  if (!Orig) return;
  class Tracked extends Orig {
    constructor(...args) {
      super(...args);
      window.__pbAudio.contexts += 1;
      const createOscillator = this.createOscillator.bind(this);
      this.createOscillator = () => {
        const osc = createOscillator();
        window.__pbAudio.oscillators += 1;
        const start = osc.start.bind(osc);
        osc.start = (...a) => {
          window.__pbAudio.started += 1;
          return start(...a);
        };
        return osc;
      };
    }
  }
  window.AudioContext = Tracked;
})();
"""


class Ctx:
    def __init__(self, browser):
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
        self.context.add_init_script(AUDIO_PROBE)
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


def create_trip():
    """A fresh Trip keeps the SSE ring clean (the demo trip replays old alerts)."""
    body = {
        "familyName": "Keluarga Pratama",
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
    trip, token = data["tripId"], data["token"]
    phase_status, _ = api(
        "PATCH", "/api/trips/%s/phase" % trip, {"to": "ARRIVAL_OFFLOADING"}, token
    )
    assert phase_status == 200, phase_status
    return trip, token


def seed_session(page, trip, token):
    page.goto(APP + "/", wait_until="domcontentloaded")
    page.evaluate(
        """([tripId, token]) => {
          localStorage.setItem('pb.session', JSON.stringify({tripId, code: '482910', token}));
          localStorage.setItem('pb.lang', 'en');
          localStorage.removeItem('pb.setup');
          localStorage.removeItem('pb.ackAlerts');
        }""",
        [trip, token],
    )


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


def shot(page, name):
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / name
    page.screenshot(path=str(path))
    info = verify_png(path)
    check("shot %s 720x1480 >5KB" % name, info["ok"], info)
    return info


def audio(page):
    return page.evaluate("window.__pbAudio || {contexts:0,oscillators:0,started:0}")


def overlay(page):
    return page.locator('[data-slot="level3-alarm"]')


def drawer(page):
    return page.locator('[data-slot="demo-controls"]')


def open_drawer(page):
    page.get_by_role("button", name="Demo", exact=True).first.click()
    drawer(page).wait_for(state="visible", timeout=5000)


def trigger_alerts(ctx, trip, token, level, title=None):
    body = {"level": level}
    if title:
        body["title"] = title
    return api("POST", "/api/trips/%s/alerts/trigger" % trip, body, token)


def main():
    with sync_playwright() as p:
        try:
            browser = p.chromium.connect_over_cdp(CDP)
        except Exception as e:  # noqa: BLE001
            print("Cannot reach CDP %s: %s" % (CDP, e))
            sys.exit(2)

        status, demo = api("GET", "/api/demo/trip")
        check("demo trip 200", status == 200, status)
        trip, token = create_trip()
        print("TRIP", trip)

        c = Ctx(browser)
        page = c.page
        try:
            seed_session(page, trip, token)
            page.goto(APP + "/trip", wait_until="domcontentloaded")
            page.get_by_role("button", name="Demo", exact=True).first.wait_for(timeout=20000)
            page.wait_for_timeout(800)
            check("trip screen rendered", page.evaluate("location.pathname") == "/trip")

            # ---------------- AC 5a: drawer opens, Escape closes ----------
            open_drawer(page)
            check("drawer open", drawer(page).is_visible())
            kbd_count = page.locator('[data-slot="kbd"]').count()
            check("drawer has 6 Kbd badges", kbd_count == 6, kbd_count)
            shot(page, "05-demo-controls-drawer.png")
            page.keyboard.press("Escape")
            drawer(page).wait_for(state="detached", timeout=4000)
            check("AC5 Escape closes drawer", drawer(page).count() == 0)

            # ---------------- AC 1: shortcut 4 -> Level 3 takeover ---------
            open_drawer(page)
            page.keyboard.press("4")
            overlay(page).wait_for(state="visible", timeout=6000)
            page.wait_for_timeout(400)
            posted = [
                r
                for r in c.responses
                if "/alerts/trigger" in r.url and r.request.method == "POST"
            ]
            body = posted[-1].request.post_data_json if posted else None
            check(
                "AC1 POST /alerts/trigger level 3",
                posted and posted[-1].status == 201 and body and body.get("level") == 3,
                {"status": posted[-1].status if posted else None, "body": body},
            )
            box = overlay(page).bounding_box()
            check(
                "AC1 overlay fills 360x740 viewport",
                box is not None and box["width"] >= 360 and box["height"] >= 740,
                box,
            )
            z = page.evaluate(
                """() => getComputedStyle(document.querySelector('[data-slot="level3-alarm"]')).zIndex"""
            )
            check("AC1 overlay z-index 50", z == "50", z)
            a1 = audio(page)
            check("AC1 Web Audio oscillator started", a1["contexts"] >= 1 and a1["started"] >= 1, a1)
            shot(page, "01-level3-alarm-en.png")

            page.keyboard.press("Escape")
            page.wait_for_timeout(300)
            check("AC1 Escape does NOT dismiss", overlay(page).count() == 1)
            page.mouse.click(180, 60)
            page.wait_for_timeout(300)
            check("AC1 backdrop click does NOT dismiss", overlay(page).count() == 1)

            # ---------------- AC 2: Pause/Mute then acknowledge ------------
            page.get_by_role("button", name="Pause / Mute").click()
            page.wait_for_timeout(300)
            muted_before = audio(page)["started"]
            page.wait_for_timeout(2500)
            still_open = overlay(page).count() == 1
            check("AC2 overlay stays open after mute", still_open)
            muted_after = audio(page)["started"]
            check(
                "AC2 no new oscillators while muted",
                muted_after == muted_before,
                {"before": muted_before, "after": muted_after},
            )
            pulse = page.evaluate(
                """() => {
                  const el = document.querySelector('[data-slot="level3-alarm"]');
                  return {
                    pulseNodes: el.querySelectorAll('.pb-alarm-pulse').length,
                    ripple: el.querySelectorAll('.pb-ripple-ring').length,
                    status: (el.querySelector('[role="status"]') || {}).textContent || '',
                  };
                }"""
            )
            check(
                "AC2 pulse frozen (0 animating nodes)",
                pulse["pulseNodes"] == 0 and pulse["ripple"] == 0,
                pulse,
            )
            shot(page, "02-level3-alarm-id-muted.png")

            cta = page.get_by_role("button", name="I'M AWAKE — CHECK NOW")
            cta_box = cta.bounding_box()
            check(
                "AC7 CTA height >= 64px",
                cta_box is not None and cta_box["height"] >= 64,
                cta_box,
            )
            cta.click()
            overlay(page).wait_for(state="detached", timeout=4000)
            check("AC2 CTA closes overlay", overlay(page).count() == 0)
            page.wait_for_timeout(1200)
            check(
                "AC2 audio stopped after acknowledge",
                page.evaluate(
                    "() => !window.__pbAudio || window.__pbAudio.started === %d" % muted_after
                ),
            )
            # The mock replays its SSE ring on reconnect; an acknowledged alarm must not re-fire.
            page.reload(wait_until="domcontentloaded")
            page.get_by_role("button", name="Demo", exact=True).first.wait_for(timeout=20000)
            page.wait_for_timeout(1500)
            check("acked alarm does not re-fire after reload", overlay(page).count() == 0)

            # ---------------- AC 3: Level 1 toast --------------------------
            before = audio(page)["started"]
            status, _ = trigger_alerts(c, trip, token, 1, "Weather & trip rhythm")
            check("AC3 trigger level 1 201", status == 201, status)
            toast = page.locator('[role="status"]').filter(has_text="Weather & trip rhythm")
            toast.first.wait_for(state="visible", timeout=8000)
            check("AC3 toast role=status visible", toast.count() >= 1)
            check("AC3 chime oscillator started", audio(page)["started"] > before)
            page.wait_for_timeout(5200)
            check(
                "AC3 toast still visible after 5s",
                page.locator('[role="status"]').filter(has_text="Weather & trip rhythm").count() >= 1,
            )
            shot(page, "04-level1-toast.png")
            check(
                "AC3 focus card not blocked",
                page.get_by_role("button", name="DONE", exact=True).first.is_visible(),
            )
            page.wait_for_timeout(3000)

            # ---------------- AC 4: Level 2 + Mi Band ----------------------
            status, _ = trigger_alerts(c, trip, token, 2, "T-15m check-out prep")
            check("AC4 trigger level 2 201", status == 201, status)
            banner = page.locator('[data-slot="level2-banner"]')
            banner.wait_for(state="visible", timeout=8000)
            text = banner.inner_text()
            check("AC4 Mi Band simulation shown", "Mi Band alert" in text, text[:160])
            shot(page, "03-level2-banner-miband.png")
            page.get_by_role("button", name="Got it").first.click()
            banner.wait_for(state="detached", timeout=4000)
            check("AC4 1-tap dismiss", banner.count() == 0)

            # ---------------- AC 6: offline local Level 3 ------------------
            c.context.set_offline(True)
            page.wait_for_timeout(300)
            open_drawer(page)
            page.keyboard.press("4")
            overlay(page).wait_for(state="visible", timeout=6000)
            page.wait_for_timeout(600)
            mp3 = [r.url for r in c.requests if ".mp3" in r.url.lower()]
            check("AC6 zero .mp3 requests", len(mp3) == 0, mp3)
            check("AC6 offline synth started", audio(page)["started"] > 0)
            check(
                "AC6 offline banner present",
                page.get_by_text("Offline", exact=False).count() >= 1,
            )
            shot(page, "06-offline-level3-alarm.png")
            page.get_by_role("button", name="I'M AWAKE — CHECK NOW").click()
            overlay(page).wait_for(state="detached", timeout=4000)
            check("AC6 offline alarm dismisses", overlay(page).count() == 0)
            c.context.set_offline(False)
            page.wait_for_timeout(500)

            # ---------------- AC 5b: shortcuts 1,2,3,5,6 -------------------
            open_drawer(page)
            page.keyboard.press("1")
            page.wait_for_function("() => location.pathname === '/setup/4'", timeout=8000)
            draft = page.evaluate("JSON.parse(localStorage.getItem('pb.setup'))")
            check(
                "AC5 #1 seeds Keluarga Pratama -> Lembang",
                draft and draft["familyName"] == "Keluarga Pratama"
                and draft["destination"]["name"] == "Lembang"
                and draft["lastStep"] == 4,
                {"familyName": draft and draft["familyName"]},
            )
            fb = api("GET", "/api/flashback?familyName=Keluarga%20Pratama&destination=Lembang")
            check("AC5 #1 flashback matched:true", fb[0] == 200 and fb[1].get("matched") is True)

            page.goto(APP + "/trip", wait_until="domcontentloaded")
            page.get_by_role("button", name="Demo", exact=True).first.wait_for(timeout=20000)
            open_drawer(page)
            page.keyboard.press("2")
            page.wait_for_timeout(1200)
            stops = [
                r for r in c.responses if "/stops" in r.url and r.request.method == "POST"
            ]
            check(
                "AC5 #2 POST /stops Rest Area KM 57",
                stops and "Rest Area KM 57" in json.dumps(stops[-1].request.post_data_json),
                stops[-1].request.post_data_json if stops else None,
            )
            banner = page.locator('[data-slot="level2-banner"]')
            banner.wait_for(state="visible", timeout=6000)
            check("AC5 #2 Level 2 banner", banner.is_visible())
            page.get_by_role("button", name="Got it").first.click()

            page.goto(APP + "/trip", wait_until="domcontentloaded")
            page.get_by_role("button", name="Demo", exact=True).first.wait_for(timeout=20000)
            open_drawer(page)
            page.keyboard.press("3")
            page.wait_for_function(
                "() => location.pathname === '/trip/vision' && location.search.includes('VEHICLE_OFFLOAD')",
                timeout=8000,
            )
            check("AC5 #3 -> /trip/vision?context=VEHICLE_OFFLOAD", True)

            page.goto(APP + "/trip", wait_until="domcontentloaded")
            page.get_by_role("button", name="Demo", exact=True).first.wait_for(timeout=20000)
            open_drawer(page)
            page.keyboard.press("5")
            page.wait_for_function(
                "() => location.pathname === '/trip/vision' && location.search.includes('ROOM_CHECKOUT')",
                timeout=8000,
            )
            check("AC5 #5 -> /trip/vision?context=ROOM_CHECKOUT", True)

            page.goto(APP + "/trip", wait_until="domcontentloaded")
            page.get_by_role("button", name="Demo", exact=True).first.wait_for(timeout=20000)
            open_drawer(page)
            phoenix = drawer(page).get_by_text("NEXT_PUBLIC_PHOENIX_URL")
            check("AC5 #6 Phoenix fallback badge", phoenix.count() == 1)
            page.keyboard.press("6")
            page.wait_for_function("() => location.pathname === '/debrief'", timeout=8000)
            check("AC5 #6 -> /debrief", True)

            # ---------------- AC 7: 360x740 no overflow --------------------
            page.goto(APP + "/trip", wait_until="domcontentloaded")
            page.get_by_role("button", name="Demo", exact=True).first.wait_for(timeout=20000)
            open_drawer(page)
            drawer_metrics = page.evaluate(
                """() => {
                  const el = document.querySelector('[data-slot="demo-controls"]');
                  return {scroll: document.documentElement.scrollWidth, panel: el.scrollWidth};
                }"""
            )
            check(
                "AC7 drawer scrollWidth <= 360",
                drawer_metrics["scroll"] <= 360 and drawer_metrics["panel"] <= 360,
                drawer_metrics,
            )
            page.keyboard.press("Escape")
            open_drawer(page)
            page.keyboard.press("4")
            overlay(page).wait_for(state="visible", timeout=6000)
            alarm_metrics = page.evaluate(
                """() => {
                  const el = document.querySelector('[data-slot="level3-alarm"]');
                  return {scroll: document.documentElement.scrollWidth, panel: el.scrollWidth};
                }"""
            )
            check(
                "AC7 alarm scrollWidth <= 360",
                alarm_metrics["scroll"] <= 360 and alarm_metrics["panel"] <= 360,
                alarm_metrics,
            )
            page.get_by_role("button", name="I'M AWAKE — CHECK NOW").click()
            overlay(page).wait_for(state="detached", timeout=4000)

            # ---------------- EN/ID parity (fresh context: offline flag residue) --
            c2 = Ctx(browser)
            try:
                trip2, token2 = create_trip()
                seed_session(c2.page, trip2, token2)
                c2.page.evaluate("localStorage.setItem('pb.lang','id')")
                c2.page.goto(APP + "/trip", wait_until="domcontentloaded")
                c2.page.get_by_role("button", name="Demo", exact=True).first.wait_for(
                    timeout=20000
                )
                c2.page.get_by_role("button", name="Demo", exact=True).first.click()
                drawer(c2.page).wait_for(state="visible", timeout=5000)
                check(
                    "ID drawer title",
                    drawer(c2.page).get_by_text("Kontrol Demo Juri").count() == 1,
                )
                c2.page.keyboard.press("4")
                overlay(c2.page).wait_for(state="visible", timeout=6000)
                check(
                    "ID CTA copy",
                    c2.page.get_by_role("button", name="SAYA SADAR — CEK SEKARANG").count() == 1,
                )
                c2.page.get_by_role("button", name="Jeda / Bisukan").click()
                c2.page.wait_for_timeout(500)
                shot(c2.page, "02-level3-alarm-id-muted.png")
                c2.page.get_by_role("button", name="SAYA SADAR — CEK SEKARANG").click()
                overlay(c2.page).wait_for(state="detached", timeout=4000)
                check("ID parity 0 console/page errors", not c2.errors()["console"] and not c2.errors()["page"], c2.errors())
            finally:
                c2.close()

            # Expected noise only: the deliberate Offline phase (net::ERR_*) and the
            # deliberate 409 from shortcut 6 re-advancing a finished Phase.
            expected = ("ERR_INTERNET_DISCONNECTED", "ERR_FAILED", "409 (Conflict)")
            real_console = [
                text for text in c.console_errors if not any(tag in text for tag in expected)
            ]
            check(
                "0 unexpected console errors, 0 page errors",
                not c.page_errors and not real_console,
                {"console": real_console, "page": c.page_errors, "expected": len(c.console_errors) - len(real_console)},
            )
        except Exception as e:  # noqa: BLE001
            try:
                OUT.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=str(OUT / "_debug-failure.png"))
                print("DEBUG path:", page.evaluate("location.href"))
                print("DEBUG body:", page.locator("body").inner_text()[:400])
                print("DEBUG session:", page.evaluate("localStorage.getItem('pb.session')"))
            except Exception:  # noqa: BLE001
                pass
            check("suite completed", False, repr(e))
        finally:
            c.close()

        print("\n%d checks, %d failed" % (len(results), len(fails)))
        for f in fails:
            print("FAILED:", f["name"], f["detail"])
        sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
