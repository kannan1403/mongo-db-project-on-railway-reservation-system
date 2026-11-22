const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

(async () => {
  try {
    const browser = await puppeteer.launch({
      executablePath: EDGE_PATH,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1.5 });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

    const outDir = path.join(__dirname, '..', 'screenshots');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    const outPath = path.join(outDir, 'test_screenshot.png');
    await page.screenshot({ path: outPath });
    console.log('SUCCESS_SCREENSHOT:', outPath);

    await browser.close();
  } catch (err) {
    console.error('ERROR_SCREENSHOT:', err);
  }
})();
