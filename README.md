# TradingView Screenshot Automation

Automated screenshot capture for TradingView charts across multiple timeframes.

## Quick Start (Double-Click to Run)

### Option 1: Python Version (Recommended)
**Double-click:** `Run_TradingView_Screenshots.bat`

This will:
1. Check for Python and install if needed
2. Install Playwright if not present
3. Run the screenshot automation
4. Open the screenshots folder when done

### Option 2: Node.js Version
**Double-click:** `Run_TradingView_Screenshots_JS.bat`

This will:
1. Check for Node.js and install if needed
2. Install npm dependencies if not present
3. Run the screenshot automation
4. Open the screenshots folder when done

---

## Files

- `Run_TradingView_Screenshots.bat` - **Double-click this to run (Python version)**
- `Run_TradingView_Screenshots_JS.bat` - Double-click this to run (Node.js version)
- `tradingview-screenshots.js` - Node.js version (JavaScript)
- `tradingview_screenshots.py` - Python version
- `tradingview-screenshots/YYYY-MM-DD/` - Output folders organized by date

## Option 1: Using Node.js (JavaScript)

### Installation

```bash
npm install
```

This will install Playwright and browser binaries.

### Run

```bash
npm run screenshots
# or
node tradingview-screenshots.js
```

## Option 2: Using Python

### Installation

```bash
pip install -r requirements.txt
playwright install
```

### Run

```bash
python tradingview_screenshots.py
```

## Configuration

Edit the script to change:

1. **Chart URL** - Change the symbol or chart link:
   - JavaScript: Edit `CHART_URL` constant
   - Python: Edit `CHART_URL` variable

2. **Timeframes** - Modify the `TIME_FRAMES` array/list to add/remove timeframes

3. **Output Directory** - Change where screenshots are saved:
   - Default: `./tradingview-screenshots/`

## Timeframes Captured

| Label | Name    |
|-------|---------|
| 1W    | Weekly  |
| 1D    | Daily   |
| 4H    | 4Hour   |
| 1H    | 1Hour   |
| 15    | 15Min   |
| 5     | 5Min    |
| 1     | 1Min    |

## Notes

- The script runs with a visible browser by default (so you can see what's happening)
- To run headless (background), change `headless: false` to `headless: true`
- The script handles TradingView's cookie consent popup automatically
- Screenshots are organized in date-wise folders (YYYY-MM-DD)
- Chart area is captured specifically (not the full page with sidebars)

## Troubleshooting

**Playwright not found:**
- Node: Run `npm install`
- Python: Run `pip install playwright && playwright install`

**Timeout errors:**
- Check your internet connection
- TradingView might be loading slowly - increase the delay values in the script

**Wrong symbol loaded:**
- Make sure you're logged into TradingView if the chart requires authentication
- Update the CHART_URL to your specific chart link

**Screenshots are blank:**
- The chart might still be loading - increase the wait times
- Try running with `headless: false` to see what's happening
