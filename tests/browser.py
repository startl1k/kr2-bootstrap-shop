"""UI regression checks: uv run --with playwright python tests/browser.py.
Uses a locally installed Chromium; override CHROMIUM_PATH if necessary.
"""
from pathlib import Path
import os
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
chromium = os.environ.get('CHROMIUM_PATH')
if not chromium:
    candidates = sorted((Path(os.environ['LOCALAPPDATA']) / 'ms-playwright').glob('chromium-*/chrome-win64/chrome.exe'))
    chromium = str(candidates[-1]) if candidates else None
screens = ROOT / 'tests' / 'screenshots'
screens.mkdir(exist_ok=True)
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chromium, headless=True)
        context = browser.new_context(viewport={'width':1440,'height':900}, device_scale_factor=1)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for name in ['index','catalog','product','order','reviews','faq','about','services','contacts']:
            page.goto(f'{base}/{name}.html', wait_until='networkidle')
            assert page.locator('h1').count() == 1, name
            assert page.locator('.site-footer').is_visible(), name
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'Overflow: {name}'
            assert page.locator('.site-header').evaluate('(el) => getComputedStyle(el).position') == 'sticky'
            assert page.locator('.navbar').evaluate('(el) => getComputedStyle(el).display') == 'flex', 'Bootstrap did not load'
        page.goto(base+'/index.html', wait_until='networkidle')
        page.screenshot(path=str(screens/'home-desktop.png'), full_page=True)
        page.goto(base+'/catalog.html', wait_until='networkidle')
        assert page.locator('.catalog-item:visible').count() == 12
        height = page.locator('#catalog-grid').bounding_box()['height']
        assert height >= 2700 - 120, f'Catalog too short: {height}'
        page.evaluate("async () => { await Promise.all(Array.from(document.images, img => { img.loading = 'eager'; return img.decode().catch(() => {}); })); }")
        page.screenshot(path=str(screens/'catalog-desktop.png'), full_page=True)
        page.evaluate('scrollTo(0, 900)')
        assert abs(page.locator('.site-header').bounding_box()['y']) < 1
        assert 80 <= page.locator('.catalog-sidebar').bounding_box()['y'] <= 120
        page.wait_for_function("!document.getElementById('back-to-top').hidden")
        page.locator('#back-to-top').click()
        page.wait_for_function('window.scrollY < 1')
        page.wait_for_function("document.getElementById('back-to-top').hidden")
        page.locator('input[value="Свет"]').check()
        assert page.locator('.catalog-item:visible').count() == 2
        page.locator('button[type="reset"]').click()
        page.wait_for_function("document.querySelectorAll('.catalog-item:not([hidden])').length === 12")
        page.locator('#search').fill('коврик')
        assert page.locator('.catalog-item:visible').count() == 1
        page.locator('#search').fill('не существует')
        assert page.locator('#empty-state').is_visible()
        page.locator('#reset-empty').click()
        page.wait_for_function("document.querySelectorAll('.catalog-item:not([hidden])').length === 12")
        page.locator('#max-price').fill('2500')
        assert page.locator('.catalog-item:visible').count() == 5
        page.locator('button[type="reset"]').click()
        page.wait_for_function("document.querySelectorAll('.catalog-item:not([hidden])').length === 12")
        page.locator('#sort').select_option('price-asc')
        assert page.locator('.catalog-item').first.get_attribute('data-id') == 'kontur'
        for product in ['luch','forma','volna','ton','orbita','linia','ritm','opora','pauza','kontur','tok','arka']:
            page.goto(base+'/product.html?id='+product, wait_until='networkidle')
            assert page.locator('#detail-order').get_attribute('href') == 'order.html?id='+product
            assert page.locator('#detail-specs dt').count() == 3
        page.locator('#detail-order').click()
        assert page.locator('#order-name').inner_text() == 'Органайзер «Арка»'
        page.locator('#delivery').select_option('courier')
        assert '2' in page.locator('#order-total').inner_text() and '190' in page.locator('#order-total').inner_text()
        assert page.locator('button[type="submit"]').is_disabled()
        assert not page.locator('#success').is_visible()
        page.locator('#name').fill('Тест')
        page.locator('#email').fill('test@example.com')
        page.locator('#phone').fill('abc')
        page.locator('#agreement').check()
        page.locator('button[type="submit"]').click()
        assert not page.locator('#success').is_visible()
        page.locator('#phone').fill('89991234567')
        assert page.locator('#phone').input_value() == '+7(999)123-45-67'
        page.locator('#phone').fill('')
        page.locator('#phone').press_sequentially('9991234567')
        assert page.locator('#phone').input_value() == '+7(999)123-45-67'
        page.locator('#agreement').uncheck()
        assert page.locator('#submit-order').is_disabled()
        page.locator('#agreement').check()
        assert page.locator('#submit-order').is_enabled()
        page.locator('button[type="submit"]').click()
        assert page.locator('#success').is_visible()
        assert page.locator('#submit-order').is_disabled()
        page.goto(base+'/product.html?id=unknown', wait_until='networkidle')
        assert page.locator('#detail-name').inner_text() == 'Лампа «Луч»'
        page.goto(base+'/faq.html', wait_until='networkidle')
        page.locator('[data-bs-target="#faq-1"]').click()
        page.wait_for_function("document.querySelector('#faq-1').classList.contains('show')")
        assert page.locator('#faq-1').is_visible()
        for width in [375,768,1024,1440,1920]:
            page.set_viewport_size({'width':width,'height':900})
            for name in ['index','catalog','order','reviews','faq','about','services','contacts','product']:
                page.goto(f'{base}/{name}.html', wait_until='networkidle')
                overflow = page.evaluate("Array.from(document.querySelectorAll('body *')).filter(el => el.getBoundingClientRect().right > innerWidth + 1).map(el => el.tagName + '.' + el.className).slice(0, 8)")
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'Overflow: {name}@{width}: {overflow}'
            print(f'PASS all pages at {width}px')
        page.set_viewport_size({'width':375,'height':812})
        page.goto(base+'/index.html', wait_until='networkidle')
        page.locator('.navbar-toggler').click()
        page.wait_for_function("document.querySelector('#mainNav').classList.contains('show')")
        assert page.locator('.nav-link[href="reviews.html"]').is_visible()
        page.locator('.nav-link[href="reviews.html"]').click()
        assert page.url.endswith('/reviews.html')
        page.goto(base+'/catalog.html', wait_until='networkidle')
        page.screenshot(path=str(screens/'catalog-mobile.png'), full_page=True)
        assert not errors, errors
        browser.close()
        print('PASS filters, sort, sticky layout, 12 product routes, form validation, totals, FAQ, mobile menu; no JS errors')
finally:
    server.shutdown()
