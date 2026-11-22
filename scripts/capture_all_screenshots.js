const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function capture() {
  console.log('Launching browser to capture application screenshots...');
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 800, deviceScaleFactor: 1.5 });

  // 1. Home Page
  console.log('1. Capturing Home Page...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.waitForSelector('.train-card');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_home_page.png') });

  // 2. Train Search Results
  console.log('2. Capturing Train Search Results...');
  // Click Popular Route Delhi -> Chennai
  await page.evaluate(() => {
    document.querySelector('.chip[data-from="NEW DELHI (NDLS)"][data-to="CHENNAI CENTRAL (MAS)"]').click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_train_search_results.png') });

  // 3. Passenger Booking Form Modal
  console.log('3. Capturing Passenger Booking Modal...');
  await page.evaluate(() => {
    // Click class 3A on Kerala SF Express
    const classBox = document.querySelector('.class-box[data-train="12626"][data-class="3A"]');
    if (classBox) classBox.click();
  });
  await page.waitForSelector('#bookingModal:not(.hidden)');
  // Fill sample passenger data
  await page.evaluate(() => {
    document.querySelector('.p-name').value = 'Rahul Sharma';
    document.querySelector('.p-age').value = '28';
    document.querySelector('.p-gender').value = 'Male';
    document.querySelector('.p-berth').value = 'Lower';
  });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_booking_modal.png') });

  // 4. Booking Confirmation (Electronic Reservation Slip)
  console.log('4. Capturing Booking Confirmation (e-Ticket Slip)...');
  // Submit booking
  await page.evaluate(() => {
    document.getElementById('confirmBookingBtn').click();
  });
  await page.waitForSelector('#ticketModal:not(.hidden)');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_booking_confirmation.png') });

  // Close ticket modal
  await page.evaluate(() => {
    document.getElementById('closeTicketModalBtn').click();
  });
  await new Promise(r => setTimeout(r, 400));

  // 5. PNR Status Enquiry
  console.log('5. Capturing PNR Enquiry...');
  await page.evaluate(() => {
    document.querySelector('.nav-btn[data-tab="tab-pnr"]').click();
  });
  await page.waitForSelector('#tab-pnr.active');
  await page.evaluate(() => {
    document.querySelector('.demo-pnr[data-pnr="4238910542"]').click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_pnr_enquiry.png') });

  // 6. Ticket Cancellation Module
  console.log('6. Capturing Ticket Cancellation Module...');
  await page.evaluate(() => {
    document.querySelector('.nav-btn[data-tab="tab-cancel"]').click();
    document.getElementById('cancelPnrInput').value = '8120493821';
    document.getElementById('fetchCancelBtn').click();
  });
  await page.waitForSelector('#executeCancelBtn');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_ticket_cancellation.png') });

  // 7. Cancellation Confirmation & Success
  console.log('7. Capturing Cancellation Execution...');
  await page.evaluate(() => {
    document.getElementById('executeCancelBtn').click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_cancellation_success.png') });

  // 8. All Bookings Master Table
  console.log('8. Capturing All Bookings Master Table...');
  await page.evaluate(() => {
    document.querySelector('.nav-btn[data-tab="tab-all-bookings"]').click();
  });
  await page.waitForSelector('#tab-all-bookings.active');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_all_bookings_table.png') });

  // 9. MongoDB Explorer & Viva Demo
  console.log('9. Capturing MongoDB Explorer & Viva Demo Panel...');
  await page.evaluate(() => {
    document.querySelector('.nav-btn[data-tab="tab-database"]').click();
  });
  await page.waitForSelector('#tab-database.active');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_mongodb_explorer.png') });

  await browser.close();
  console.log('ALL SCREENSHOTS CAPTURED SUCCESSFULLY!');
}

capture().catch(err => {
  console.error('Capture failed:', err);
  process.exit(1);
});
