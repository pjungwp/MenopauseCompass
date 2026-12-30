from urllib.parse import parse_qs, urlsplit
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173"
with sync_playwright() as w:
    browser = w.chromium.launch()
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(11000)
    page.goto(url + "/")
    page.locator("main input[type=search]").fill("hot flashes")
    page.locator("main button[type=submit]").tap()
    page.wait_for_url("**/learn/search?*")
    page.get_by_label("Filter by topic").select_option("hot-flashes")
    page.wait_for_url("**/learn/search?*topic=hot-flashes")
    results = page.url
    faq = page.locator('main a[href^="/learn/faq/"]').first
    faq.click()
    page.get_by_role("link", name="Search results").click()
    page.wait_for_url("**/learn/search?*")
    assert parse_qs(urlsplit(page.url).query) == parse_qs(urlsplit(results).query)
    page.evaluate("localStorage.setItem('mc.visitPrep',JSON.stringify({notes:'test note',custom:['Existing']}))")
    for _ in range(2):
        faq.click()
        question = page.locator("main h1").inner_text()
        page.get_by_text("Add to visit questions").click()
        page.wait_for_url("**/learn/visit-prep")
        page.wait_for_function("JSON.parse(localStorage.getItem('mc.visitPrep')).custom.length >= 2")
        saved = page.evaluate("JSON.parse(localStorage.getItem('mc.visitPrep'))")
        assert saved["notes"] == "test note" and saved["custom"] == ["Existing", question]
        page.goto(results)
    print("Search, return, repeated FAQ addition and notes passed")
    page.locator('nav[aria-label=Audience] a[href="/academy"]:visible').tap()
    page.locator(".hero-actions button").tap()
    page.wait_for_url("**/practice/session")
    page.locator("[role=radio]").first.wait_for()
    session = page.evaluate("localStorage.getItem('mc.activeSession')")
    assert session
    page.goto(url + "/academy")
    page.get_by_text("Resume practice").wait_for()
    assert page.locator(".hero-actions button").count() == 0
    page.locator('nav[aria-label=Academy] a[href="/academy/practice/setup"]:visible').click()
    page.get_by_role("button", name="Discard", exact=True).click()
    page.get_by_role("button", name="Start session").click()
    assert page.evaluate("localStorage.getItem('mc.activeSession')") == session
    page.get_by_role("link", name="Resume", exact=True).click()
    page.wait_for_url("**/practice/session")
    page.goto(url + "/academy/review")
    page.get_by_label("Filter by category").select_option("Organ systems")
    page.locator('main a[href$="/osteoporosis-aging"]').wait_for()
    assert page.locator('main a[href$="/physiology-straw"]').count() == 0
    assert not errors, errors
    print("Audience switch, quick start, cancelled discard and replacement, resume passed")
    browser.close()
