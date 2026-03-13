import asyncio
import os
from datetime import datetime
from playwright.async_api import async_playwright

# Configuration - Both ES and NQ Futures
SYMBOLS = [
    {'chart_symbol': 'ESH2026', 'name': 'ES_Futures', 'display': 'ES (E-mini S&P 500)'},
    {'chart_symbol': 'NQH2026', 'name': 'NQ_Futures', 'display': 'NQ (E-mini Nasdaq 100)'}
]

TIME_FRAMES = [
    {'label': '1W', 'name': 'Weekly'},
    {'label': '1D', 'name': 'Daily'},
    {'label': '4H', 'name': '4Hour'},
    {'label': '1H', 'name': '1Hour'},
    {'label': '15', 'name': '15Min'},
    {'label': '5', 'name': '5Min'},
    {'label': '1', 'name': '1Min'}
]

# Get current date for folder naming
TODAY = datetime.now().strftime('%Y-%m-%d')
BASE_OUTPUT_DIR = os.path.join(os.path.dirname(__file__), 'tradingview-screenshots', TODAY)

# Create ES and NQ subfolders
ES_OUTPUT_DIR = os.path.join(BASE_OUTPUT_DIR, 'ES')
NQ_OUTPUT_DIR = os.path.join(BASE_OUTPUT_DIR, 'NQ')
os.makedirs(ES_OUTPUT_DIR, exist_ok=True)
os.makedirs(NQ_OUTPUT_DIR, exist_ok=True)

async def take_screenshot(page, timeframe, symbol_name, output_dir, index, total):
    print(f"\n[{index + 1}/{total}] Processing {timeframe['name']} ({timeframe['label']})...")

    try:
        # Step 1: Click chart and type timeframe directly
        print(f"  1. Switching timeframe...")
        chart_area = page.locator('.chart-gui-wrapper, .chart-container').first
        if await chart_area.is_visible(timeout=5000):
            await chart_area.click()
            await asyncio.sleep(0.3)

        # Just type the timeframe and press Enter
        await page.keyboard.type(timeframe['label'])
        print(f"     Typed: {timeframe['label']}")
        await asyncio.sleep(0.3)
        await page.keyboard.press('Enter')
        await asyncio.sleep(3)

        # Step 2: Reset chart (Alt+R)
        print(f"  2. Resetting chart (Alt+R)...")
        await page.keyboard.press('Alt+R')
        await asyncio.sleep(2)

        # Step 3: Zoom in 5 times
        print(f"  3. Zooming in 5 times...")
        chart_area = page.locator('.chart-gui-wrapper, .chart-container').first
        if await chart_area.is_visible(timeout=3000):
            await chart_area.click()
            await asyncio.sleep(0.3)
            for i in range(5):
                await page.mouse.wheel(0, -500)
                await asyncio.sleep(0.3)
        await asyncio.sleep(1)

        # Close any open menus
        await page.keyboard.press('Escape')
        await asyncio.sleep(0.3)

    except Exception as e:
        print(f"  Error: {e}")
        await page.keyboard.type(timeframe['label'])
        await asyncio.sleep(2)
        await page.keyboard.press('Alt+R')
        await asyncio.sleep(2)

    # Step 4: Take screenshot
    print(f"  4. Taking screenshot...")
    filename = f"{symbol_name}_{timeframe['name']}.jpg"
    filepath = os.path.join(output_dir, filename)

    try:
        chart_area = page.locator('.chart-gui-wrapper, .chart-container, [data-name="chart-container"]').first
        if await chart_area.is_visible(timeout=5000):
            await chart_area.screenshot(path=filepath, type='jpeg', quality=90)
        else:
            await page.screenshot(path=filepath, type='jpeg', quality=90)
    except:
        await page.screenshot(path=filepath, type='jpeg', quality=90)

    print(f"     Screenshot saved: {filepath}")

async def process_symbol(page, symbol, total_symbols, symbol_index):
    """Process all timeframes for a single symbol"""
    print(f"\n{'='*60}")
    print(f"Processing Symbol {symbol_index}/{total_symbols}: {symbol['display']}")
    print(f"{'='*60}")

    # Step 0: Type symbol to switch to it
    print(f"\nSwitching to {symbol['chart_symbol']} chart...")
    chart_area = page.locator('.chart-gui-wrapper, .chart-container').first
    if await chart_area.is_visible(timeout=5000):
        await chart_area.click()
        await asyncio.sleep(0.3)

    # Type the symbol (e.g., ESH2026 or NQH2026)
    await page.keyboard.type(symbol['chart_symbol'])
    print(f"Typed: {symbol['chart_symbol']}")
    await asyncio.sleep(0.5)
    await page.keyboard.press('Enter')
    print(f"Waiting for chart to load...")
    await asyncio.sleep(5)

    # Handle cookie consent if present (only first time)
    if symbol_index == 1:
        try:
            cookie_btn = page.locator('button:has-text("Accept"), button:has-text("I accept"), button:has-text("Got it")').first
            if await cookie_btn.is_visible(timeout=5000):
                await cookie_btn.click()
                await asyncio.sleep(1)
        except:
            pass

    # Determine output folder based on symbol
    if 'ES' in symbol['name']:
        output_dir = ES_OUTPUT_DIR
    else:
        output_dir = NQ_OUTPUT_DIR

    # Take screenshots for each timeframe
    for i, tf in enumerate(TIME_FRAMES):
        await take_screenshot(page, tf, symbol['name'], output_dir, i, len(TIME_FRAMES))

    print(f"\n{'='*60}")
    print(f"Completed {symbol['display']}")
    print(f"{'='*60}")

async def main():
    print('=' * 60)
    print('TradingView Screenshot Automation - ES & NQ Futures')
    print('=' * 60)
    print(f"Base directory: {BASE_OUTPUT_DIR}")
    print(f"ES folder: {ES_OUTPUT_DIR}")
    print(f"NQ folder: {NQ_OUTPUT_DIR}")
    print(f"Total symbols: {len(SYMBOLS)} (ES + NQ)")
    print(f"Timeframes per symbol: {len(TIME_FRAMES)}")
    print(f"Total screenshots: {len(SYMBOLS) * len(TIME_FRAMES)}")
    print('=' * 60)

    async with async_playwright() as p:
        browser = await p.chromium.launch(
            headless=False,
            args=['--start-maximized']
        )

        context = await browser.new_context(
            viewport={'width': 1920, 'height': 1080}
        )

        page = await context.new_page()

        # Open TradingView chart once
        print('\nOpening TradingView chart...')
        await page.goto('https://www.tradingview.com/chart/', wait_until='networkidle', timeout=60000)
        print('Chart loaded. Waiting for initial render...')
        await asyncio.sleep(5)

        # Process each symbol (type symbol to switch)
        for idx, symbol in enumerate(SYMBOLS, 1):
            await process_symbol(page, symbol, len(SYMBOLS), idx)

        print('\n' + '=' * 60)
        print('ALL SCREENSHOTS CAPTURED SUCCESSFULLY!')
        print(f"Symbols: ES + NQ")
        print(f"Total screenshots: {len(SYMBOLS) * len(TIME_FRAMES)}")
        print(f"Location: {BASE_OUTPUT_DIR}")
        print(f"  - ES: {ES_OUTPUT_DIR}")
        print(f"  - NQ: {NQ_OUTPUT_DIR}")
        print('=' * 60)

        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
