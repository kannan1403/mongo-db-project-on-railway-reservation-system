const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const hljs = require('highlight.js');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CODE_IMG_DIR = path.join(__dirname, '..', 'code_screenshots');

if (!fs.existsSync(CODE_IMG_DIR)) {
  fs.mkdirSync(CODE_IMG_DIR, { recursive: true });
}

// Get the official VS Code / VS2015 CSS theme from highlight.js
const vsCssPath = path.join(__dirname, '..', 'node_modules', 'highlight.js', 'styles', 'vs2015.css');
const vsCss = fs.readFileSync(vsCssPath, 'utf8');

function createVsCodeHtml(fileName, lang, rawCode, startLine = 1) {
  // Highlight with highlight.js
  const highlighted = hljs.highlight(rawCode, { language: lang }).value;
  const lines = highlighted.split('\n');

  const linesHtml = lines.map((lineContent, i) => {
    const lineNum = startLine + i;
    return `
      <div class="line">
        <span class="line-num">${lineNum}</span>
        <span class="line-content">${lineContent || '&nbsp;'}</span>
      </div>
    `;
  }).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    ${vsCss}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #1e1e1e;
      color: #d4d4d4;
      font-family: 'Consolas', 'Courier New', monospace;
      padding: 0;
      width: 780px;
    }
    .vscode-window {
      background: #1e1e1e;
      border: 1px solid #3c3c3c;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 6px 20px rgba(0,0,0,0.6);
    }
    .vscode-titlebar {
      background: #252526;
      padding: 6px 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid #1e1e1e;
    }
    .dots {
      display: flex;
      gap: 6px;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
    .dot-red { background: #ff5f56; }
    .dot-yellow { background: #ffbd2e; }
    .dot-green { background: #27c93f; }
    
    .tab-bar {
      display: flex;
      background: #252526;
    }
    .tab {
      background: #1e1e1e;
      color: #ffffff;
      padding: 6px 14px;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      border-top: 2px solid #007acc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .tab-icon {
      color: #e37933;
      font-weight: bold;
    }
    .tab-close {
      color: #888888;
      font-size: 11px;
      margin-left: 6px;
    }
    .editor-body {
      padding: 10px 0 14px 0;
      font-size: 12.5px;
      line-height: 18px;
      background: #1e1e1e;
    }
    .line {
      display: flex;
      min-height: 18px;
    }
    .line-num {
      width: 44px;
      text-align: right;
      padding-right: 12px;
      color: #858585;
      user-select: none;
      font-size: 11.5px;
    }
    .line-content {
      flex: 1;
      white-space: pre-wrap;
      word-break: break-all;
      padding-right: 14px;
    }
    .hljs {
      background: transparent !important;
      padding: 0 !important;
    }
  </style>
</head>
<body>
  <div class="vscode-window">
    <div class="vscode-titlebar">
      <div class="dots">
        <span class="dot dot-red"></span>
        <span class="dot dot-yellow"></span>
        <span class="dot dot-green"></span>
      </div>
      <div class="tab">
        <span class="tab-icon">&lt;/&gt;</span>
        <span>${fileName}</span>
        <span class="tab-close">&times;</span>
      </div>
    </div>
    <div class="editor-body">
      ${linesHtml}
    </div>
  </div>
</body>
</html>
  `;
}

async function renderSnippet(browser, fileName, lang, code, startLine, outName) {
  const page = await browser.newPage();
  const htmlContent = createVsCodeHtml(fileName, lang, code, startLine);
  await page.setContent(htmlContent, { waitUntil: 'load' });
  const element = await page.$('.vscode-window');
  const outPath = path.join(CODE_IMG_DIR, outName);
  await element.screenshot({ path: outPath, omitBackground: true });
  await page.close();
  console.log('Generated code image:', outName);
}

async function generateAll() {
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  // 1. Index.html snippet (Page 2 of report)
  const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const indexSnippet = indexHtml.split('\n').slice(0, 36).join('\n');
  await renderSnippet(browser, 'Index.html', 'xml', indexSnippet, 1, 'code_index_html.png');

  // 2. Booking / Search script snippet (Page 3 of report)
  const appJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');
  const appSnippet = appJs.split('\n').slice(65, 102).join('\n');
  await renderSnippet(browser, 'BookingClient.js', 'javascript', appSnippet, 66, 'code_booking_client.png');

  // 3. Server.js Booking REST API endpoint (Page 4 of report)
  const serverJs = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  const serverSnippet1 = serverJs.split('\n').slice(100, 137).join('\n');
  await renderSnippet(browser, 'Server.js - Booking API', 'javascript', serverSnippet1, 101, 'code_server_booking.png');

  // 4. Mongoose Booking Model & PNR Schema (Page 5 of report)
  const bookingModel = fs.readFileSync(path.join(__dirname, '..', 'models', 'Booking.js'), 'utf8');
  const bookingSnippet = bookingModel.split('\n').slice(0, 37).join('\n');
  await renderSnippet(browser, 'BookingModel.js', 'javascript', bookingSnippet, 1, 'code_booking_model.png');

  // 5. Backend Server Routes & Cancellation (Page 10 of report)
  const serverSnippet2 = serverJs.split('\n').slice(170, 207).join('\n');
  await renderSnippet(browser, 'Server.js - Cancellation & Restore', 'javascript', serverSnippet2, 171, 'code_server_cancel.png');

  // 6. Train Model & MongoDB Connection db.js (Page 11 of report)
  const trainModel = fs.readFileSync(path.join(__dirname, '..', 'models', 'Train.js'), 'utf8');
  const trainSnippet = trainModel.split('\n').slice(0, 23).join('\n');
  const dbJs = fs.readFileSync(path.join(__dirname, '..', 'db.js'), 'utf8');
  const dbSnippet = dbJs.split('\n').slice(0, 15).join('\n');
  const combinedSnippet = trainSnippet + '\n\n// --- db.js (MongoDB Connection) ---\n' + dbSnippet;
  await renderSnippet(browser, 'TrainModel_db.js', 'javascript', combinedSnippet, 1, 'code_db_operations.png');

  await browser.close();
  console.log('ALL VS CODE SCREENSHOTS GENERATED WITH HIGHLIGHT.JS!');
}

generateAll().catch(err => {
  console.error('Error generating VS Code images:', err);
  process.exit(1);
});
