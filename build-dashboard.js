const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = path.join(__dirname, 'tradingview-screenshots');
const TEMPLATE_FILE = path.join(__dirname, 'dashboard-template.html');
const OUTPUT_FILE = path.join(__dirname, 'dashboard.html');

// HTML Template
const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TradingView Charts Dashboard</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', sans-serif;
            background: linear-gradient(135deg, #0a0f1a 0%, #0f172a 50%, #1a1f35 100%);
            min-height: 100vh;
            color: #e2e8f0;
        }
        .header {
            background: rgba(10, 15, 26, 0.95);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            padding: 20px 40px;
            position: sticky;
            top: 0;
            z-index: 100;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .header h1 {
            font-size: 26px;
            font-weight: 700;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .container { max-width: 1800px; margin: 0 auto; padding: 30px 40px; }
        .calendar-view { display: none; }
        .calendar-view.active { display: block; }
        .calendar-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
        }
        .calendar-header h2 { font-size: 28px; font-weight: 600; color: #f1f5f9; }
        .calendar-nav { display: flex; gap: 12px; }
        .calendar-nav button {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #e2e8f0;
            padding: 12px 24px;
            border-radius: 12px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
        }
        .calendar-nav button:hover { background: rgba(59, 130, 246, 0.2); }
        .calendar-grid {
            display: grid;
            grid-template-columns: repeat(7, 1fr);
            gap: 15px;
        }
        .calendar-day-header {
            text-align: center;
            padding: 18px;
            font-weight: 600;
            color: #94a3b8;
            font-size: 13px;
            text-transform: uppercase;
        }
        .calendar-day {
            aspect-ratio: 1;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 20px;
            padding: 18px;
            cursor: pointer;
            transition: all 0.4s ease;
            position: relative;
            display: flex;
            flex-direction: column;
        }
        .calendar-day:hover {
            background: rgba(59, 130, 246, 0.1);
            transform: translateY(-4px);
        }
        .calendar-day.has-data {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1));
            border-color: rgba(99, 102, 241, 0.3);
        }
        .calendar-day.has-data::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 3px;
            background: linear-gradient(90deg, #3b82f6, #8b5cf6);
        }
        .day-number { font-size: 24px; font-weight: 700; color: #f1f5f9; }
        .day-weekday { font-size: 12px; color: #64748b; text-transform: uppercase; }
        .day-charts-preview { margin-top: auto; }
        .chart-mini-bar { height: 4px; border-radius: 2px; margin: 4px 0; }
        .chart-mini-bar.es { background: linear-gradient(90deg, #3b82f6, #06b6d4); }
        .chart-mini-bar.nq { background: linear-gradient(90deg, #8b5cf6, #ec4899); }
        .day-chart-count { font-size: 11px; color: #94a3b8; margin-top: 8px; }
        .date-detail-view { display: none; }
        .date-detail-view.active { display: block; }
        .date-detail-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            padding: 20px 25px;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 16px;
        }
        .back-btn {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 24px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            color: #e2e8f0;
            font-size: 14px;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .back-btn:hover { background: rgba(59, 130, 246, 0.2); }
        .split-container {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 25px;
            height: calc(100vh - 250px);
        }
        .symbol-panel {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 24px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
        }
        .symbol-panel.es { border-top: 3px solid #3b82f6; }
        .symbol-panel.nq { border-top: 3px solid #8b5cf6; }
        .panel-header {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 20px 25px;
            background: rgba(255, 255, 255, 0.03);
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .panel-icon {
            width: 45px; height: 45px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            font-weight: 700;
            color: white;
        }
        .panel-icon.es { background: linear-gradient(135deg, #3b82f6, #06b6d4); }
        .panel-icon.nq { background: linear-gradient(135deg, #8b5cf6, #ec4899); }
        .panel-title h3 { font-size: 18px; font-weight: 600; color: #f1f5f9; }
        .panel-content { flex: 1; overflow-y: auto; padding: 20px; }
        .charts-collage {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
        }
        .chart-thumb {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 16px;
            overflow: hidden;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
        }
        .chart-thumb:hover { transform: scale(1.03); border-color: rgba(99, 102, 241, 0.5); }
        .chart-thumb img { width: 100%; aspect-ratio: 16/10; object-fit: cover; display: block; }
        .chart-overlay {
            position: absolute;
            bottom: 0; left: 0; right: 0;
            padding: 15px;
            background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
        }
        .chart-label { font-size: 13px; font-weight: 600; color: white; }
        .chart-expand {
            width: 32px; height: 32px;
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.15);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            opacity: 0;
            transition: all 0.3s ease;
        }
        .chart-thumb:hover .chart-expand { opacity: 1; }
        .modal-overlay {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.95);
            backdrop-filter: blur(20px);
            z-index: 1000;
            padding: 30px;
            overflow: auto;
        }
        .modal-overlay.active {
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .modal-content {
            background: rgba(15, 23, 42, 0.98);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            max-width: 95vw;
            max-height: 95vh;
            overflow: hidden;
        }
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 25px 30px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .modal-badge {
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            color: white;
        }
        .modal-badge.es { background: linear-gradient(135deg, #3b82f6, #06b6d4); }
        .modal-badge.nq { background: linear-gradient(135deg, #8b5cf6, #ec4899); }
        .modal-close {
            width: 44px; height: 44px;
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #94a3b8;
            font-size: 18px;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        .modal-close:hover {
            background: rgba(239, 68, 68, 0.2);
            color: #ef4444;
            transform: rotate(90deg);
        }
        .modal-image-container {
            padding: 30px;
            display: flex;
            justify-content: center;
            align-items: center;
            background: #000;
        }
        .modal-image { max-width: 100%; max-height: 75vh; border-radius: 12px; }
        @media (max-width: 1200px) {
            .split-container { grid-template-columns: 1fr; height: auto; }
        }
    </style>
</head>
<body>
    <header class="header">
        <h1><i class="fas fa-chart-line"></i>TradingView Charts</h1>
    </header>

    <div class="container">
        <div class="calendar-view active" id="calendarView">
            <div class="calendar-header">
                <h2 id="currentMonth">Select a Date</h2>
                <div class="calendar-nav">
                    <button onclick="changeMonth(-1)"><i class="fas fa-chevron-left"></i></button>
                    <button onclick="changeMonth(1)"><i class="fas fa-chevron-right"></i></button>
                </div>
            </div>
            <div class="calendar-grid" id="calendarGrid"></div>
        </div>

        <div class="date-detail-view" id="dateDetailView">
            <div class="date-detail-header">
                <div style="display: flex; align-items: center; gap: 20px;">
                    <h2 id="selectedDate">Date</h2>
                    <span style="padding: 8px 16px; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border-radius: 20px; font-size: 13px; font-weight: 600;" id="chartCount">0 Charts</span>
                </div>
                <button class="back-btn" onclick="showCalendar()">
                    <i class="fas fa-arrow-left"></i> Back to Calendar
                </button>
            </div>
            <div class="split-container">
                <div class="symbol-panel es">
                    <div class="panel-header">
                        <div class="panel-icon es">ES</div>
                        <div class="panel-title"><h3>E-mini S&P 500</h3><p id="esSubtitle">0 charts</p></div>
                    </div>
                    <div class="panel-content">
                        <div class="charts-collage" id="esCollage"></div>
                    </div>
                </div>
                <div class="symbol-panel nq">
                    <div class="panel-header">
                        <div class="panel-icon nq">NQ</div>
                        <div class="panel-title"><h3>E-mini Nasdaq-100</h3><p id="nqSubtitle">0 charts</p></div>
                    </div>
                    <div class="panel-content">
                        <div class="charts-collage" id="nqCollage"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="modal-overlay" id="previewModal" onclick="closeModal(event)">
        <div class="modal-content" onclick="event.stopPropagation()">
            <div class="modal-header">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <span class="modal-badge es" id="modalBadge">ES</span>
                    <h3 id="modalChartName">Chart</h3>
                </div>
                <button class="modal-close" onclick="closeModal()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-image-container">
                <img class="modal-image" id="modalImage" src="" alt="Chart Preview">
            </div>
        </div>
    </div>

<script>
// DATA WILL BE INSERTED HERE
const CHART_DATA = {{DATA}};

let currentDate = new Date();
let selectedDate = null;
let currentChartIndex = 0;
let currentSymbol = 'es';
let currentCharts = [];

function generateCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    document.getElementById('currentMonth').textContent =
        new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        const el = document.createElement('div');
        el.className = 'calendar-day-header';
        el.textContent = day;
        grid.appendChild(el);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement('div'));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';

        const dateStr = \`\${year}-\${String(month + 1).padStart(2, '0')}-\${String(day).padStart(2, '0')}\`;
        const dateData = CHART_DATA[dateStr];
        const hasData = dateData && (dateData.es.length > 0 || dateData.nq.length > 0);

        const weekday = new Date(year, month, day).toLocaleDateString('en-US', { weekday: 'short' });

        if (hasData) {
            dayEl.classList.add('has-data');
            dayEl.onclick = () => showDateDetail(dateStr);
        }

        dayEl.innerHTML = \`
            <div class="day-number">\${day}</div>
            <div class="day-weekday">\${weekday}</div>
            \${hasData ? \`
                <div class="day-charts-preview">
                    \${dateData.es.length > 0 ? '<div class="chart-mini-bar es"></div>' : ''}
                    \${dateData.nq.length > 0 ? '<div class="chart-mini-bar nq"></div>' : ''}
                    <div class="day-chart-count">\${dateData.es.length + dateData.nq.length} charts</div>
                </div>
            \` : ''}
        \`;

        grid.appendChild(dayEl);
    }
}

function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    generateCalendar();
}

function showDateDetail(dateStr) {
    selectedDate = dateStr;
    const data = CHART_DATA[dateStr];
    if (!data) return;

    document.getElementById('calendarView').classList.remove('active');
    document.getElementById('dateDetailView').classList.add('active');

    const totalCharts = data.es.length + data.nq.length;
    document.getElementById('selectedDate').textContent = new Date(dateStr).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric'
    });
    document.getElementById('chartCount').textContent = \`\${totalCharts} Charts\`;

    document.getElementById('esSubtitle').textContent = \`\${data.es.length} charts\`;
    const esCollage = document.getElementById('esCollage');
    esCollage.innerHTML = '';
    data.es.forEach((chart, index) => {
        esCollage.appendChild(createChartThumb(chart, 'es', index));
    });

    document.getElementById('nqSubtitle').textContent = \`\${data.nq.length} charts\`;
    const nqCollage = document.getElementById('nqCollage');
    nqCollage.innerHTML = '';
    data.nq.forEach((chart, index) => {
        nqCollage.appendChild(createChartThumb(chart, 'nq', index));
    });
}

function showCalendar() {
    document.getElementById('calendarView').classList.add('active');
    document.getElementById('dateDetailView').classList.remove('active');
}

function createChartThumb(chart, symbol, index) {
    const thumb = document.createElement('div');
    thumb.className = 'chart-thumb';
    thumb.onclick = () => openPreview(symbol, index);

    thumb.innerHTML = \`
        <img src="\${chart.path}" alt="\${chart.name}" loading="lazy">
        <div class="chart-overlay">
            <span class="chart-label">\${chart.label}</span>
            <span class="chart-expand"><i class="fas fa-expand"></i></span>
        </div>
    \`;

    return thumb;
}

function openPreview(symbol, index) {
    currentSymbol = symbol;
    currentChartIndex = index;
    currentCharts = CHART_DATA[selectedDate][symbol];
    updateModal();
    document.getElementById('previewModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(event) {
    if (!event || event.target.id === 'previewModal') {
        document.getElementById('previewModal').classList.remove('active');
        document.body.style.overflow = '';
    }
}

function updateModal() {
    const chart = currentCharts[currentChartIndex];
    document.getElementById('modalImage').src = chart.path;
    document.getElementById('modalBadge').textContent = currentSymbol.toUpperCase();
    document.getElementById('modalBadge').className = \`modal-badge \${currentSymbol}\`;
    document.getElementById('modalChartName').textContent = chart.name + ' Chart';
}

document.addEventListener('keydown', (e) => {
    if (!document.getElementById('previewModal').classList.contains('active')) return;
    if (e.key === 'Escape') closeModal();
});

generateCalendar();
</script>
</body>
</html>`;

function scanDirectory() {
    const data = {};

    if (!fs.existsSync(SCREENSHOTS_DIR)) {
        console.log('Screenshots directory not found:', SCREENSHOTS_DIR);
        return data;
    }

    const dateFolders = fs.readdirSync(SCREENSHOTS_DIR)
        .filter(folder => {
            const folderPath = path.join(SCREENSHOTS_DIR, folder);
            return fs.statSync(folderPath).isDirectory() && /\d{4}-\d{2}-\d{2}/.test(folder);
        })
        .sort((a, b) => new Date(b) - new Date(a));

    dateFolders.forEach(dateFolder => {
        const datePath = path.join(SCREENSHOTS_DIR, dateFolder);
        const dateData = { es: [], nq: [] };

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
            dateData.es = sortByTimeframe(esFiles);
        }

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
            dateData.nq = sortByTimeframe(nqFiles);
        }

        if (dateData.es.length > 0 || dateData.nq.length > 0) {
            data[dateFolder] = dateData;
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
    return order[label] !== undefined ? order[label] : 999;
}

function sortByTimeframe(charts) {
    const priority = ['1W', '1D', '4H', '1H', '15', '5', '1'];
    return charts.sort((a, b) => {
        const aIndex = priority.indexOf(a.label);
        const bIndex = priority.indexOf(b.label);
        // If not found in priority, put at the end
        const aOrder = aIndex === -1 ? 999 : aIndex;
        const bOrder = bIndex === -1 ? 999 : bIndex;
        return aOrder - bOrder;
    });
}

function buildDashboard() {
    console.log('Scanning screenshots folder...');
    const data = scanDirectory();

    console.log(`Found ${Object.keys(data).length} date(s) with screenshots`);
    Object.keys(data).forEach(date => {
        console.log(`  ${date}: ${data[date].es.length} ES, ${data[date].nq.length} NQ`);
    });

    // Replace {{DATA}} placeholder with actual JSON data
    const finalHtml = htmlTemplate.replace('{{DATA}}', JSON.stringify(data, null, 2));

    fs.writeFileSync(OUTPUT_FILE, finalHtml);
    console.log(`\nDashboard built successfully: ${OUTPUT_FILE}`);
    console.log('You can now open dashboard.html directly in your browser!');
}

buildDashboard();
