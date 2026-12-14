#!/usr/bin/env python3
"""Dual-browser (Chromium & WebKit) verification for krokiweb after `npm run build`."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import mkdtemp
from threading import Thread
import sys
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


root = Path(__file__).resolve().parents[1] / "dist"
if not root.exists():
    raise SystemExit("dist/ yok. Önce `npm run build` çalıştırın.")

ThreadingHTTPServer.request_queue_size = 64
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}"

engine = sys.argv[1] if len(sys.argv) > 1 else "chromium"
out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(mkdtemp(prefix=f"kroki-{engine}-"))
out.mkdir(parents=True, exist_ok=True)

paths = {
    "index": ["/", "/en/"],
    "privacy": ["/gizlilik/", "/en/privacy/"],
    "terms": ["/kosullar/", "/en/terms/"],
    "support": ["/destek/", "/en/support/"],
    "about": ["/hakkinda/", "/en/about/"],
    "catalog": ["/katalog/", "/en/catalog/"],
    "blog": ["/blog/", "/en/blog/"],
    "post": ["/blog/aralikli-tekrar/", "/en/blog/spaced-repetition/"],
    "second": ["/blog/kendi-kendine-aciklama/", "/en/blog/self-explanation/"],
    "course": ["/kurs/bellek/", "/en/course/memory/"],
}

errors = []
with sync_playwright() as pw:
    bt = getattr(pw, engine)
    launch_kwargs = {"executable_path": bt.executable_path} if engine == "webkit" else {}
    browser = bt.launch(**launch_kwargs)
    for w, h in [(1440, 900), (390, 844)]:
        page = browser.new_page(viewport={"width": w, "height": h})
        page.set_default_timeout(30000)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("response", lambda r: errors.append(f"http {r.status}: {r.url}") if r.status >= 400 else None)

        for k, loc in paths.items():
            for i, lang in enumerate(["tr", "en"]):
                key = f"{k}-{lang}-{w}"
                print(f"[{engine}] {key}", flush=True)
                page.goto(url + loc[i], wait_until="domcontentloaded")
                page.evaluate("document.body.offsetHeight")
                page.evaluate("document.fonts.ready")
                assert page.locator("html").get_attribute("lang") == lang, key
                assert page.locator(".lang-switch").get_attribute("href") == loc[1 - i], key
                assert page.evaluate('Array.from(document.fonts).filter(f => f.status === "loaded").length >= 2'), f"fonts {key}"
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f"overflow {key}"
                assert page.locator("form, [data-notify]").count() == 0, f"notify form {key}"

                # Force decode all visible images
                img_ok = page.evaluate("""async () => {
                  const imgs = Array.from(document.images).filter(im => im.getAttribute('src'));
                  for (const im of imgs) {
                    im.loading = 'eager';
                    if (!im.complete) await im.decode().catch(() => {});
                  }
                  return imgs.every(im => im.complete && im.naturalWidth > 0);
                }""")
                assert img_ok, f"broken image on {key}"

                if k == "index":
                    # Verify hero subtitle & non-breaking brand signature typography
                    sig = page.evaluate("""() => {
                      const sub = document.querySelector('.hero-sub');
                      const sign = document.querySelector('.hero-sign');
                      const subCs = getComputedStyle(sub);
                      const signCs = getComputedStyle(sign);
                      const subRect = sub.getBoundingClientRect();
                      const signRects = sign.getClientRects();
                      return {
                        subWeight: parseFloat(subCs.fontWeight),
                        signWeight: parseFloat(signCs.fontWeight),
                        subLines: Math.round(subRect.height / parseFloat(subCs.lineHeight)),
                        signRects: signRects.length,
                        subText: sub.innerText.trim(),
                      };
                    }""")
                    assert sig["signWeight"] > sig["subWeight"], f"signature weight {sig} on {key}"
                    assert sig["signRects"] == 1, f"signature wrapped {sig} on {key}"
                    if w >= 1200:
                        assert sig["subLines"] == 1, f"desktop subtitle wrapped ({sig['subLines']} lines) on {key}: {sig['subText']}"

                    # Move mouse to neutral top-left corner so hover does not distort rest shots
                    page.mouse.move(2, 2)
                    page.wait_for_timeout(120)
                    page.screenshot(path=str(out / f"01-hero-{lang}-{w}.png"))

                    # Scroll cleanly to 02 Books
                    if w >= 900:
                        page.evaluate("window.scrollTo({top: document.getElementById('secki').offsetTop - 64, behavior: 'instant'})")
                    else:
                        page.evaluate("document.getElementById('secki').scrollIntoView({behavior: 'instant'})")
                    page.wait_for_timeout(120)
                    page.screenshot(path=str(out / f"02-books-{lang}-{w}.png"))

                    # Test dark mode screenshots on desktop & mobile TR/EN
                    page.emulate_media(color_scheme="dark")
                    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
                    page.wait_for_timeout(100)
                    page.screenshot(path=str(out / f"01-hero-dark-{lang}-{w}.png"))
                    if w >= 900:
                        page.evaluate("window.scrollTo({top: document.getElementById('secki').offsetTop - 64, behavior: 'instant'})")
                        page.wait_for_timeout(100)
                        page.screenshot(path=str(out / f"02-books-dark-{lang}-{w}.png"))
                    page.emulate_media(color_scheme="light")
                    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")

                    # Test 3 interactive questions (single open, cinema frame toggle, Escape close)
                    for spot in ["arch", "moon", "cinema"]:
                        page.locator(f'.p-trigger[data-spot="{spot}"]').click()
                        assert page.locator(f'#panel-{spot}').is_visible(), f"panel {spot} {key}"
                        assert page.locator(f'.p-node[data-spot="{spot}"]').get_attribute("aria-expanded") == "true"
                        other_open = page.locator(".p-panel:not([hidden])").count()
                        assert other_open == 1, f"expected 1 open panel, got {other_open}"
                    page.locator('[data-frame-set="without"]').click()
                    assert page.locator('[data-diag="cinema"]').get_attribute("data-frame") == "without"
                    page.keyboard.press("Escape")
                    assert page.locator(".p-panel:not([hidden])").count() == 0

                    # Also verify clicking + node directly opens & toggles closed
                    page.locator('.p-node[data-spot="arch"]').click()
                    assert page.locator("#panel-arch").is_visible()
                    page.locator('.p-node[data-spot="arch"]').click()
                    assert not page.locator("#panel-arch").is_visible()

                    # Test 5 book collections switcher
                    assert page.locator("[data-col-counter]").inner_text().strip() == "01 / 05"
                    first_title = page.locator("[data-col-title]").inner_text().strip()
                    page.locator("[data-col-next]").click()
                    assert page.locator("[data-col-counter]").inner_text().strip() == "02 / 05"
                    assert page.locator("[data-col-title]").inner_text().strip() != first_title
                    page.locator("[data-col-prev]").click()
                    assert page.locator("[data-col-counter]").inner_text().strip() == "01 / 05"

                    # Test 20 fields expandable drawer
                    page.locator("[data-fields-toggle]").click()
                    assert page.locator("#all-fields-drawer").is_visible()
                    assert page.locator("#all-fields-drawer a").count() == 20
                    page.locator("[data-fields-toggle]").click()
                    assert not page.locator("#all-fields-drawer").is_visible()

                    # Test store buttons (header on desktop, mobile strip on mobile)
                    stores_sel = ".head-stores .stores" if w >= 900 else ".hero-mobile-stores .stores"
                    soon_word = "Coming soon" if i else "Yakında"
                    for j in (0, 1):
                        page.locator(f"{stores_sel} .store-btn").nth(j).click()
                        assert soon_word in page.locator(f"{stores_sel} .store-status").inner_text(), f"store {j} {key}"

                    # Test mobile menu & >=44px tap targets on mobile
                    if w < 860:
                        page.locator(".menu-btn").click()
                        assert page.locator(".site-head.nav-open").count() == 1
                        page.keyboard.press("Escape")
                        assert page.locator(".site-head.nav-open").count() == 0
                        min_tap = page.evaluate("""() => {
                          const els = document.querySelectorAll('.p-node, .p-trigger, .circle-btn, .fields-more, .menu-btn');
                          return Math.min(...Array.from(els).map(e => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)));
                        }""")
                        assert min_tap >= 44, f"tap target {min_tap}px < 44px on {key}"

                    # Test reduced motion & dark media
                    page.emulate_media(color_scheme="dark", reduced_motion="reduce")
                    assert page.evaluate("getComputedStyle(document.documentElement).scrollBehavior") == "auto"
                    page.emulate_media(color_scheme="light", reduced_motion="no-preference")

                    # Test language toggle navigation
                    page.locator(".lang-switch").click()
                    page.wait_for_url(url + loc[1 - i])

                elif k in ("privacy", "terms", "support", "about"):
                    page.screenshot(path=str(out / f"{key}.png"), full_page=True)
                    if k == "support":
                        page.locator("summary").first.click()
                        assert page.locator("details[open]").count() >= 1

                elif k == "catalog":
                    page.fill("#q", "memory" if i else "bellek")
                    assert page.locator("[data-results-grid] a").count() >= 1

                elif k == "post":
                    soon_word = "Coming soon" if i else "Yakında"
                    for j in (0, 1):
                        page.locator(".post-cta .store-btn").nth(j).click()
                        assert soon_word in page.locator(".post-cta .store-status").inner_text()
                    page.locator(".post-cta .ccard").click()
                    page.wait_for_url(url + paths["course"][i])

                elif k == "course":
                    soon_word = "Coming soon" if i else "Yakında"
                    for j in (0, 1):
                        page.locator(".course-cta .store-btn").nth(j).click()
                        assert soon_word in page.locator(".course-cta .store-status").inner_text()

        page.close()
    browser.close()

server.shutdown()
print(f"PASS {engine} -> {out} (errors={len(errors)})", flush=True)
if errors:
    print("\n".join(errors))
    raise SystemExit(1)
