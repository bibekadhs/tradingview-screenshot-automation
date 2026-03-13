const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = path.join(__dirname, 'tradingview-screenshots');
const OUTPUT_FILE = path.join(__dirname, 'chart-data.json');

function scanDirectory() {
    const data = {
        dates: [],
        charts: {}
    };

    // Check if screenshots directory exists
    if (!fs.existsSync(SCREENSHOTS_DIR)) {
        console.log('Screenshots directory not found:', SCREENSHOTS_DIR);
        return data;
    }

    // Get all date folders
    const dateFolders = fs.readdirSync(SCREENSHOTS_DIR)
        .filter(folder => {
            const folderPath = path.join(SCREENSHOTS_DIR, folder);
            return fs.statSync(folderPath).isDirectory() && /\d{4}-\d{2}-\d{2}/.test(folder);
        })
        .sort((a, b) => new Date(b) - new Date(a)); // Sort newest first

    dateFolders.forEach(dateFolder => {
        const datePath = path.join(SCREENSHOTS_DIR, dateFolder);
        const dateData = {
            date: dateFolder,
            es: [],
            nq: []
        };

        // Check ES folder
        const esPath = path.join(datePath, 'ES');
        if (fs.existsSync(esPath)) {
            const esFiles = fs.readdirSync(esPath)
                .filter(file => file.endsWith('.jpg') || file.endsWith('.png'))
                .map(file => {
                    const timeframe = extractTimeframe(file);
                    return {
                        file: file,
                        name: timeframe.name,
                        label: timeframe.label,
                        path: `tradingview-screenshots/${dateFolder}/ES/${file}`
                    };
                })
                .sort((a, b) => getTimeframeOrder(a.label) - getTimeframeOrder(b.label));
            dateData.es = esFiles;
        }

        // Check NQ folder
        const nqPath = path.join(datePath, 'NQ');
        if (fs.existsSync(nqPath)) {
            const nqFiles = fs.readdirSync(nqPath)
                .filter(file => file.endsWith('.jpg') || file.endsWith('.png'))
                .map(file => {
                    const timeframe = extractTimeframe(file);
                    return {
                        file: file,
                        name: timeframe.name,
                        label: timeframe.label,
                        path: `tradingview-screenshots/${dateFolder}/NQ/${file}`
                    };
                })
                .sort((a, b) => getTimeframeOrder(a.label) - getTimeframeOrder(b.label));
            dateData.nq = nqFiles;
        }

        // Only add if has charts
        if (dateData.es.length > 0 || dateData.nq.length > 0) {
            data.dates.push(dateData);
            data.charts[dateFolder] = dateData;
        }
    });

    return data;
}

function extractTimeframe(filename) {
    const timeframes = {
        'Weekly': { name: 'Weekly', label: '1W' },
        'Daily': { name: 'Daily', label: '1D' },
        '4Hour': { name: '4 Hour', label: '4H' },
        '1Hour': { name: '1 Hour', label: '1H' },
        '15Min': { name: '15 Minute', label: '15' },
        '5Min': { name: '5 Minute', label: '5' },
        '1Min': { name: '1 Minute', label: '1' }
    };

    for (const [key, value] of Object.entries(timeframes)) {
        if (filename.includes(key)) {
            return value;
        }
    }

    return { name: 'Unknown', label: '?' };
}

function getTimeframeOrder(label) {
    const order = { '1W': 0, '1D': 1, '4H': 2, '1H': 3, '15': 4, '5': 5, '1': 6 };
    return order[label] || 999;
}

function updateDashboard() {
    console.log('Scanning screenshots folder...');
    const data = scanDirectory();

    console.log(`Found ${data.dates.length} date(s) with screenshots`);
    data.dates.forEach(date => {
        console.log(`  ${date.date}: ${date.es.length} ES, ${date.nq.length} NQ`);
    });

    // Write JSON file
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2));
    console.log(`\nData saved to: ${OUTPUT_FILE}`);
    console.log('Dashboard will load this data automatically!');
}

// Run immediately
updateDashboard();

// Watch for changes (optional)
if (process.argv.includes('--watch')) {
    console.log('\nWatching for changes... (Press Ctrl+C to stop)');
    fs.watch(SCREENSHOTS_DIR, { recursive: true }, (eventType, filename) => {
        console.log(`\nDetected change: ${filename}`);
        setTimeout(updateDashboard, 500); // Debounce
    });
}
