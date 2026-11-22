const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const ROOT_DIR = path.join(__dirname, '..');
const OUTPUT_PDF = path.join(ROOT_DIR, 'Railway_Reservation_System_Mini_Project.pdf');

function getBase64Image(filePath) {
  const fileData = fs.readFileSync(filePath);
  return `data:image/png;base64,${fileData.toString('base64')}`;
}

async function buildPdf() {
  console.log('Reading screenshot and code images...');

  // Code images
  const imgIndexHtml = getBase64Image(path.join(ROOT_DIR, 'code_screenshots', 'code_index_html.png'));
  const imgBookingClient = getBase64Image(path.join(ROOT_DIR, 'code_screenshots', 'code_booking_client.png'));
  const imgServerBooking = getBase64Image(path.join(ROOT_DIR, 'code_screenshots', 'code_server_booking.png'));
  const imgBookingModel = getBase64Image(path.join(ROOT_DIR, 'code_screenshots', 'code_booking_model.png'));
  const imgServerCancel = getBase64Image(path.join(ROOT_DIR, 'code_screenshots', 'code_server_cancel.png'));
  const imgDbOperations = getBase64Image(path.join(ROOT_DIR, 'code_screenshots', 'code_db_operations.png'));

  // Output screenshots
  const imgHome = getBase64Image(path.join(ROOT_DIR, 'screenshots', '01_home_page.png'));
  const imgSearchResults = getBase64Image(path.join(ROOT_DIR, 'screenshots', '02_train_search_results.png'));
  const imgBookingModal = getBase64Image(path.join(ROOT_DIR, 'screenshots', '03_booking_modal.png'));
  const imgConfirmation = getBase64Image(path.join(ROOT_DIR, 'screenshots', '04_booking_confirmation.png'));
  const imgPnrEnquiry = getBase64Image(path.join(ROOT_DIR, 'screenshots', '05_pnr_enquiry.png'));
  const imgCancellation = getBase64Image(path.join(ROOT_DIR, 'screenshots', '06_ticket_cancellation.png'));
  const imgDbExplorer = getBase64Image(path.join(ROOT_DIR, 'screenshots', '09_mongodb_explorer.png'));

  console.log('Constructing 12-page report HTML matching Mini_project_final.pdf...');

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>CS22311 - Railway Reservation System using MongoDB</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      background: #ffffff;
      color: #000000;
      font-size: 13pt;
      line-height: 1.45;
    }
    .page-container {
      width: 210mm;
      height: 297mm;
      padding: 16mm 14mm 14mm 14mm;
      page-break-after: always;
      position: relative;
      background: #ffffff;
    }
    .page-border {
      width: 100%;
      height: 100%;
      border: 1.2px solid #000000;
      padding: 20px 24px;
      position: relative;
      display: flex;
      flex-direction: column;
    }
    .page-footer {
      position: absolute;
      bottom: 12px;
      left: 24px;
      right: 24px;
      display: flex;
      justify-content: space-between;
      font-size: 11pt;
      font-family: 'Times New Roman', Times, serif;
    }

    /* Page 1 Header */
    .lab-header {
      text-align: center;
      margin-bottom: 16px;
    }
    .lab-header h2 {
      font-size: 13.5pt;
      font-weight: bold;
      letter-spacing: 0.5px;
      margin-bottom: 14px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      font-size: 12pt;
      font-weight: bold;
      margin-bottom: 14px;
    }
    .meta-left {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .project-title {
      text-align: center;
      font-size: 13pt;
      font-weight: bold;
      text-transform: uppercase;
      margin: 8px 0 18px 0;
      border-bottom: 1px solid #000;
      padding-bottom: 8px;
    }

    /* Section Styles */
    .section-title {
      font-size: 12pt;
      font-weight: bold;
      text-transform: uppercase;
      margin-top: 14px;
      margin-bottom: 6px;
    }
    .section-body {
      font-size: 11.5pt;
      text-align: justify;
      line-height: 1.5;
      margin-bottom: 12px;
    }
    .bullet-list {
      margin-left: 28px;
      margin-top: 4px;
      margin-bottom: 8px;
    }
    .bullet-list li {
      font-size: 11pt;
      margin-bottom: 3px;
    }

    /* Code & Screenshot Pages */
    .page-heading {
      font-size: 13pt;
      font-weight: bold;
      margin-bottom: 8px;
    }
    .page-subheading {
      font-size: 12pt;
      font-weight: bold;
      text-align: center;
      margin-bottom: 12px;
    }
    .center-heading {
      text-align: center;
      font-size: 13.5pt;
      font-weight: bold;
      letter-spacing: 1px;
      margin-bottom: 16px;
    }
    .code-img-wrapper {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 8px 0;
    }
    .code-img-wrapper img {
      max-width: 98%;
      max-height: 228mm;
      object-fit: contain;
      box-shadow: 0 2px 10px rgba(0,0,0,0.15);
      border-radius: 4px;
    }
    .screenshot-single-wrapper {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .screenshot-single-wrapper img {
      max-width: 100%;
      max-height: 220mm;
      object-fit: contain;
      border: 1px solid #d0d0d0;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .screenshot-dual-wrapper {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      align-items: center;
      gap: 12px;
    }
    .screenshot-dual-wrapper img {
      max-width: 98%;
      max-height: 106mm;
      object-fit: contain;
      border: 1px solid #d0d0d0;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }
  </style>
</head>
<body>

  <!-- ======================================================== -->
  <!-- PAGE 1: TITLE, AIM, OBJECTIVE, SCOPE, REQUIREMENTS      -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="lab-header">
        <h2>CS22311-DATABASE MANAGEMENT SYSTEM LABORATORY</h2>
      </div>

      <div class="meta-row">
        <div class="meta-left">
          <span>EX NO:</span>
          <span>DATE:</span>
        </div>
      </div>

      <div class="project-title">
        RAILWAY RESERVATION SYSTEM USING MONGODB
      </div>

      <div class="section-title">AIM:</div>
      <div class="section-body">
        To develop a Railway Reservation System using MongoDB.
      </div>

      <div class="section-title">OBJECTIVE:</div>
      <div class="section-body">
        To develop a <strong>Railway Reservation System</strong> that provides an efficient and organized way to search train schedules, check seat availability, book passenger tickets, generate unique PNR numbers, retrieve reservation records, and process ticket cancellations using <strong>MongoDB</strong> as the backend database. The system aims to eliminate manual record keeping, reduce booking errors, and provide a simple, responsive web interface for managing railway reservations. It also demonstrates essential database operations such as data insertion, retrieval, modification, deletion, schema indexing, and aggregation.
      </div>

      <div class="section-title">SCOPE OF RAILWAY RESERVATION SYSTEM:</div>
      <div class="section-body">
        The Railway Reservation System is designed to manage railway ticketing workflows in a centralized database. It includes modules for train route scheduling, seat availability lookup, passenger details intake, ticket booking, PNR status tracking, and booking cancellation. Users can search for available trains between selected stations, book tickets across various travel classes (Sleeper, AC Tier, etc.), receive instant confirmation with an allocated PNR, check ticket validity, and cancel reservations when needed through a localhost-based web application. The system uses MongoDB for efficient storage and retrieval of structured and semi-structured data and demonstrates important database concepts such as <strong>collections, documents, references, nested arrays, validation, indexing, and aggregation</strong>. The system can also serve as a foundation for future enhancements such as payment gateway integration, live train GPS tracking, Tatkal quota management, and cloud deployment.
      </div>

      <div class="section-title">SYSTEM REQUIREMENTS:</div>
      <div class="section-body">
        <strong>Front end:</strong> HTML, CSS, JS<br/>
        <strong>Back end:</strong> Node.js, Express.js<br/>
        <strong>Database:</strong> MongoDB<br/>
        <strong>Development Tools:</strong> VS Code, MongoDB Compass, Modern Web Browser, Node Package Manager (npm)
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 1</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 2: FRONTEND - Index.html                            -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">FRONTEND :-</div>
      <div class="page-subheading">Index.html</div>

      <div class="code-img-wrapper">
        <img src="${imgIndexHtml}" alt="Index.html VS Code" />
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 2</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 3: FRONTEND - BookingClient.js                      -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">FRONTEND JAVASCRIPT :-</div>
      <div class="page-subheading">BookingClient.js (app.js)</div>

      <div class="code-img-wrapper">
        <img src="${imgBookingClient}" alt="BookingClient.js VS Code" />
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 3</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 4: BACKEND - Server.js Booking REST API             -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">BACKEND REST API :-</div>
      <div class="page-subheading">Server.js (Reservation Endpoint & Seat Allocation)</div>

      <div class="code-img-wrapper">
        <img src="${imgServerBooking}" alt="Server.js VS Code" />
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 4</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 5: DATABASE - BookingModel.js                       -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">MONGODB SCHEMA & MODEL :-</div>
      <div class="page-subheading">BookingModel.js (Mongoose Schema & PNR Index)</div>

      <div class="code-img-wrapper">
        <img src="${imgBookingModel}" alt="BookingModel.js VS Code" />
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 5</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 6: SCREENSHOTS - Home Page & Train Search           -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="center-heading">SCREENSHOTS</div>
      <div class="page-subheading" style="text-align: left; margin-bottom: 8px;">1. Railway Reservation System - Home & Train Search Portal</div>

      <div class="screenshot-single-wrapper">
        <img src="${imgHome}" alt="Home Page Screenshot" />
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 6</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 7: SCREENSHOTS - Results & Booking Modal            -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">OUTPUT / RESULTS :-</div>

      <div class="screenshot-dual-wrapper">
        <div style="width: 100%; text-align: center;">
          <div style="font-size: 11pt; font-weight: bold; margin-bottom: 4px;">2. Train Search Results with Class-wise Seat Availability</div>
          <img src="${imgSearchResults}" alt="Search Results Screenshot" />
        </div>
        <div style="width: 100%; text-align: center;">
          <div style="font-size: 11pt; font-weight: bold; margin-bottom: 4px;">3. Passenger Booking Form Modal & Dynamic Fare Calculation</div>
          <img src="${imgBookingModal}" alt="Booking Form Screenshot" />
        </div>
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 7</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 8: SCREENSHOTS - Confirmation & PNR Enquiry         -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">OUTPUT / RESULTS :-</div>

      <div class="screenshot-dual-wrapper">
        <div style="width: 100%; text-align: center;">
          <div style="font-size: 11pt; font-weight: bold; margin-bottom: 4px;">4. Electronic Reservation Slip (ERS) e-Ticket with Generated PNR</div>
          <img src="${imgConfirmation}" alt="Confirmation Screenshot" />
        </div>
        <div style="width: 100%; text-align: center;">
          <div style="font-size: 11pt; font-weight: bold; margin-bottom: 4px;">5. Passenger Name Record (PNR) Status Enquiry & Real-Time Tracking</div>
          <img src="${imgPnrEnquiry}" alt="PNR Enquiry Screenshot" />
        </div>
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 8</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 9: SCREENSHOTS - Cancellation & MongoDB Explorer    -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">OUTPUT / RESULTS :-</div>

      <div class="screenshot-dual-wrapper">
        <div style="width: 100%; text-align: center;">
          <div style="font-size: 11pt; font-weight: bold; margin-bottom: 4px;">6. Ticket Cancellation Module with Seat Recovery Verification</div>
          <img src="${imgCancellation}" alt="Cancellation Screenshot" />
        </div>
        <div style="width: 100%; text-align: center;">
          <div style="font-size: 11pt; font-weight: bold; margin-bottom: 4px;">7. MongoDB Collections Explorer, Schema Breakdown & Aggregation Stats</div>
          <img src="${imgDbExplorer}" alt="MongoDB Explorer Screenshot" />
        </div>
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 9</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 10: BACKEND - Node.js Server Cancellation Route    -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">BACKEND: Node.js</div>
      <div class="page-subheading">Server.js (Cancellation Route & Atomic Seat Increment)</div>

      <div class="code-img-wrapper">
        <img src="${imgServerCancel}" alt="Backend Node.js VS Code" />
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 10</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 11: BACKEND - Train Model & DB Operations          -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="page-heading">DATABASE OPERATIONS :-</div>
      <div class="page-subheading">TrainModel.js & db.js (MongoDB Connection Manager)</div>

      <div class="code-img-wrapper">
        <img src="${imgDbOperations}" alt="Database Operations VS Code" />
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 11</span>
      </div>
    </div>
  </div>

  <!-- ======================================================== -->
  <!-- PAGE 12: CONCLUSION                                      -->
  <!-- ======================================================== -->
  <div class="page-container">
    <div class="page-border">
      <div class="section-title" style="margin-top: 40px; margin-bottom: 18px; font-size: 13pt;">CONCLUSION :</div>

      <div class="section-body" style="font-size: 12pt; line-height: 1.65; margin-bottom: 24px;">
        The <strong>Railway Reservation System</strong> provides an organized and efficient solution for searching train schedules, booking passenger tickets, checking live seat availability, generating unique PNR numbers, and managing ticket cancellations. By using <strong>MongoDB</strong> as the backend database and a localhost-based web interface, the system enables users to easily check train timings, enter passenger details, select travel classes (1A, 2A, 3A, Sleeper, Chair Car), and receive instant electronic reservation confirmations.
      </div>

      <div class="section-body" style="font-size: 12pt; line-height: 1.65; margin-bottom: 24px;">
        The project demonstrates essential database management concepts such as <strong>CRUD operations, data validation, searching, referencing, embedded subdocuments, indexing on unique fields, and aggregation pipelines</strong>. It eliminates manual record keeping, reduces human error, and provides faster, reliable access to railway reservation records. The system can be further enhanced with features such as online payment gateway integration, user authentication and role-based access control, SMS/email notifications, and cloud deployment, making it suitable for future development into a full-scale railway ticketing portal.
      </div>

      <div class="page-footer">
        <span>Reg No: 2127250501100</span>
        <span>Page Number: 12</span>
      </div>
    </div>
  </div>

</body>
</html>
  `;

  console.log('Launching browser to print PDF...');
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: OUTPUT_PDF,
    format: 'A4',
    printBackground: true,
    margin: { top: 0, bottom: 0, left: 0, right: 0 }
  });

  await browser.close();
  console.log('SUCCESS! PDF generated at:', OUTPUT_PDF);
}

buildPdf().catch(err => {
  console.error('Failed to generate PDF:', err);
  process.exit(1);
});
