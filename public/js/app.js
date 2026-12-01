/**
 * Railway Reservation System - Frontend Client Application
 * CS22311 Database Management System Laboratory Mini-Project
 * Interacts with Node.js/Express REST APIs and MongoDB
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. STATE & DOM ELEMENTS
  // ==========================================
  let currentTrainList = [];
  let selectedTrain = null;
  let selectedClass = null;

  // Use the Express server when opened as a file or from a local static server.
  const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const usesSeparateLocalServer = isLocalHost && window.location.port !== '3000';
  const API_BASE = window.location.protocol === 'file:' || usesSeparateLocalServer
    ? 'http://localhost:3000'
    : '';

  // Tabs
  const navButtons = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  // Search
  const trainSearchForm = document.getElementById('trainSearchForm');
  const fromStationSelect = document.getElementById('fromStation');
  const toStationSelect = document.getElementById('toStation');
  const journeyDateInput = document.getElementById('journeyDate');
  const travelClassFilter = document.getElementById('travelClassFilter');
  const swapStationsBtn = document.getElementById('swapStationsBtn');
  const trainsList = document.getElementById('trainsList');
  const resultsCountBadge = document.getElementById('resultsCountBadge');
  const routeChips = document.querySelectorAll('.chip[data-from]');

  // Modals
  const bookingModal = document.getElementById('bookingModal');
  const closeBookingModalBtn = document.getElementById('closeBookingModalBtn');
  const cancelModalBtn = document.getElementById('cancelModalBtn');
  const passengerBookingForm = document.getElementById('passengerBookingForm');
  const addPassengerBtn = document.getElementById('addPassengerBtn');
  const passengersList = document.getElementById('passengersList');
  const modalTotalAmount = document.getElementById('modalTotalAmount');
  const fareBreakdown = document.getElementById('fareBreakdown');

  // Ticket Modal
  const ticketModal = document.getElementById('ticketModal');
  const closeTicketModalBtn = document.getElementById('closeTicketModalBtn');
  const printTicketBtn = document.getElementById('printTicketBtn');
  const printableTicketArea = document.getElementById('printableTicketArea');
  const ticketWatermarkText = document.querySelector('.ticket-watermark-text');

  // PNR Enquiry
  const pnrInput = document.getElementById('pnrInput');
  const checkPnrBtn = document.getElementById('checkPnrBtn');
  const pnrResultArea = document.getElementById('pnrResultArea');
  const demoPnrChips = document.querySelectorAll('.demo-pnr');

  // Cancellation
  const cancelPnrInput = document.getElementById('cancelPnrInput');
  const fetchCancelBtn = document.getElementById('fetchCancelBtn');
  const cancelDetailsArea = document.getElementById('cancelDetailsArea');

  // All Bookings
  const allBookingsTableBody = document.getElementById('allBookingsTableBody');
  const refreshBookingsBtn = document.getElementById('refreshBookingsBtn');

  // Database Explorer
  const reseedDbBtn = document.getElementById('reseedDbBtn');

  // Alerts
  const alertBox = document.getElementById('alertBox');

  // Set default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formattedTomorrow = tomorrow.toISOString().split('T')[0];
  journeyDateInput.value = formattedTomorrow;
  journeyDateInput.min = new Date().toISOString().split('T')[0];

  // ==========================================
  // 2. TAB SWITCHING
  // ==========================================
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      navButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetTab = document.getElementById(btn.dataset.tab);
      if (targetTab) {
        targetTab.classList.add('active');
      }

      // Contextual refresh on tab switch
      if (btn.dataset.tab === 'tab-all-bookings') {
        fetchAllBookings();
      } else if (btn.dataset.tab === 'tab-database') {
        fetchAdminStats();
      }
    });
  });

  // ==========================================
  // 3. SEARCH & TRAIN RESULTS
  // ==========================================

  // Swap stations
  swapStationsBtn.addEventListener('click', () => {
    const temp = fromStationSelect.value;
    fromStationSelect.value = toStationSelect.value;
    toStationSelect.value = temp;
  });

  // Quick route chips
  routeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      fromStationSelect.value = chip.dataset.from;
      toStationSelect.value = chip.dataset.to;
      searchTrains();
    });
  });

  // Search form submit
  trainSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    searchTrains();
  });

  async function searchTrains() {
    const source = fromStationSelect.value;
    const destination = toStationSelect.value;
    const date = journeyDateInput.value;
    const travelClass = travelClassFilter.value;

    if (source === destination && source !== '') {
      showAlert('Origin and Destination stations cannot be the same.', 'danger');
      return;
    }

    trainsList.innerHTML = `<div class="loading-state" style="padding: 30px; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p style="margin-top: 10px;">Querying MongoDB for available trains...</p></div>`;

    try {
      let url = `${API_BASE}/api/trains/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&date=${date}&travelClass=${travelClass}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        currentTrainList = data.trains;
        renderTrainResults(data.trains, date);
      } else {
        showSearchError(data.error || 'Failed to search trains.');
      }
    } catch (err) {
      console.error(err);
      showSearchError('Could not connect to the server. Run "npm start" in the project folder, then open http://localhost:3000.');
    }
  }

  function showSearchError(message) {
    resultsCountBadge.textContent = 'Search unavailable';
    resultsCountBadge.className = 'badge badge-danger';
    const errorMessage = document.createElement('div');
    errorMessage.className = 'alert alert-danger';
    errorMessage.setAttribute('role', 'alert');
    errorMessage.textContent = message;
    trainsList.innerHTML = '';
    trainsList.appendChild(errorMessage);
  }

  function renderTrainResults(trains, date) {
    if (!trains.length) {
      resultsCountBadge.textContent = '0 trains found';
      resultsCountBadge.className = 'badge badge-danger';
      trainsList.innerHTML = `
        <div class="card" style="text-align: center; padding: 40px;">
          <i class="fa-solid fa-train-circle-xmark fa-3x" style="color: #c62828; margin-bottom: 12px;"></i>
          <h3>No direct trains found for this route.</h3>
          <p class="subtext">Please try searching with alternative stations (e.g. New Delhi to Chennai Central).</p>
        </div>
      `;
      return;
    }

    resultsCountBadge.textContent = `${trains.length} trains available`;
    resultsCountBadge.className = 'badge badge-success';

    let html = '';
    trains.forEach(t => {
      const runsText = t.runsOn ? t.runsOn.join(' ') : 'Daily';

      let classesHtml = '';
      t.classes.forEach(c => {
        const isAvail = c.availableSeats > 0;
        const availClass = isAvail ? 'color: #2e7d32;' : 'color: #c62828;';
        const availText = isAvail ? `AVAIL ${c.availableSeats}` : 'NOT AVAILABLE';

        classesHtml += `
          <div class="class-box" data-train="${t.trainNumber}" data-class="${c.className}">
            <span class="class-name">${c.className}</span>
            <span class="class-fare">₹${c.fare}</span>
            <span class="class-avail" style="${availClass}">${availText}</span>
          </div>
        `;
      });

      html += `
        <div class="train-card" id="train-card-${t.trainNumber}">
          <div class="train-header-row">
            <div class="train-title-area">
              <span class="train-number-badge">${t.trainNumber}</span>
              <span class="train-name-text">${t.trainName}</span>
            </div>
            <div class="runs-on-text">
              <i class="fa-regular fa-clock"></i> Runs On: <strong>${runsText}</strong>
            </div>
          </div>

          <div class="train-body-row">
            <div class="time-box">
              <span class="time-val">${t.departureTime}</span>
              <span class="station-val">${t.source}</span>
            </div>

            <div class="duration-box">
              <span class="duration-text">${t.duration}</span>
              <div class="duration-line"></div>
            </div>

            <div class="time-box">
              <span class="time-val">${t.arrivalTime}</span>
              <span class="station-val">${t.destination}</span>
            </div>

            <div class="classes-grid">
              ${classesHtml}
            </div>
          </div>
        </div>
      `;
    });

    trainsList.innerHTML = html;

    // Attach click events on class boxes to trigger booking
    document.querySelectorAll('.class-box').forEach(box => {
      box.addEventListener('click', () => {
        const trainNum = box.dataset.train;
        const className = box.dataset.class;
        openBookingModal(trainNum, className, date);
      });
    });
  }

  // ==========================================
  // 4. BOOKING MODAL & FORM LOGIC
  // ==========================================

  function openBookingModal(trainNumber, className, journeyDate) {
    selectedTrain = currentTrainList.find(t => t.trainNumber === trainNumber);
    if (!selectedTrain) return;

    selectedClass = selectedTrain.classes.find(c => c.className === className);
    if (!selectedClass) return;

    if (selectedClass.availableSeats <= 0) {
      showAlert(`Sorry, no seats available in class ${className} for this train.`, 'danger');
      return;
    }

    // Populate modal banner
    document.getElementById('modalTrainTitle').textContent = `${selectedTrain.trainNumber} - ${selectedTrain.trainName}`;
    document.getElementById('modalRoute').textContent = `${selectedTrain.source} ➔ ${selectedTrain.destination}`;
    document.getElementById('modalDate').textContent = journeyDate;
    document.getElementById('modalClass').textContent = `${selectedClass.className} (${selectedClass.classFullName})`;
    document.getElementById('modalFare').textContent = `₹${selectedClass.fare}`;
    document.getElementById('modalSeats').textContent = `${selectedClass.availableSeats} Available`;

    // Populate hidden inputs
    document.getElementById('bookTrainNumber').value = selectedTrain.trainNumber;
    document.getElementById('bookJourneyDate').value = journeyDate;
    document.getElementById('bookTravelClass').value = selectedClass.className;
    document.getElementById('bookFarePerSeat').value = selectedClass.fare;

    // Reset passengers list to 1 default passenger
    passengersList.innerHTML = `
      <div class="passenger-row" data-index="1">
        <div class="row-header">
          <span>Passenger #1</span>
        </div>
        <div class="fields-row">
          <div class="input-field name-field">
            <input type="text" class="p-name" placeholder="Full Name (e.g. Ramesh Kumar)" required />
          </div>
          <div class="input-field age-field">
            <input type="number" class="p-age" placeholder="Age" min="1" max="110" required />
          </div>
          <div class="input-field gender-field">
            <select class="p-gender" required>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div class="input-field berth-field">
            <select class="p-berth">
              <option value="No Preference">No Preference</option>
              <option value="Lower">Lower Berth</option>
              <option value="Middle">Middle Berth</option>
              <option value="Upper">Upper Berth</option>
              <option value="Side Lower">Side Lower</option>
              <option value="Side Upper">Side Upper</option>
            </select>
          </div>
        </div>
      </div>
    `;

    updateTotalFare();
    bookingModal.classList.remove('hidden');
  }

  function updateTotalFare() {
    const passengerCount = passengersList.querySelectorAll('.passenger-row').length;
    const farePerSeat = Number(document.getElementById('bookFarePerSeat').value || 0);
    const total = passengerCount * farePerSeat;

    modalTotalAmount.textContent = `₹${total.toLocaleString('en-IN')}`;
    fareBreakdown.textContent = `(${passengerCount} Passenger${passengerCount > 1 ? 's' : ''} × ₹${farePerSeat})`;
  }

  // Add passenger row (up to 4)
  addPassengerBtn.addEventListener('click', () => {
    const rows = passengersList.querySelectorAll('.passenger-row');
    if (rows.length >= 4) {
      alert('Maximum 4 passengers allowed per reservation ticket.');
      return;
    }

    const nextIndex = rows.length + 1;
    const rowDiv = document.createElement('div');
    rowDiv.className = 'passenger-row';
    rowDiv.dataset.index = nextIndex;
    rowDiv.innerHTML = `
      <div class="row-header">
        <span>Passenger #${nextIndex}</span>
        <button type="button" class="btn btn-outline btn-sm remove-p-btn" style="color: #c62828; border: none; padding: 2px 6px;">
          <i class="fa-solid fa-trash"></i> Remove
        </button>
      </div>
      <div class="fields-row">
        <div class="input-field name-field">
          <input type="text" class="p-name" placeholder="Full Name" required />
        </div>
        <div class="input-field age-field">
          <input type="number" class="p-age" placeholder="Age" min="1" max="110" required />
        </div>
        <div class="input-field gender-field">
          <select class="p-gender" required>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div class="input-field berth-field">
          <select class="p-berth">
            <option value="No Preference">No Preference</option>
            <option value="Lower">Lower Berth</option>
            <option value="Middle">Middle Berth</option>
            <option value="Upper">Upper Berth</option>
            <option value="Side Lower">Side Lower</option>
            <option value="Side Upper">Side Upper</option>
          </select>
        </div>
      </div>
    `;

    passengersList.appendChild(rowDiv);
    updateTotalFare();

    rowDiv.querySelector('.remove-p-btn').addEventListener('click', () => {
      rowDiv.remove();
      // Re-index remaining rows
      passengersList.querySelectorAll('.passenger-row').forEach((r, idx) => {
        r.dataset.index = idx + 1;
        r.querySelector('.row-header span').textContent = `Passenger #${idx + 1}`;
      });
      updateTotalFare();
    });
  });

  // Close modals
  closeBookingModalBtn.addEventListener('click', () => bookingModal.classList.add('hidden'));
  cancelModalBtn.addEventListener('click', () => bookingModal.classList.add('hidden'));
  closeTicketModalBtn.addEventListener('click', () => ticketModal.classList.add('hidden'));

  // Submit Booking Form
  passengerBookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const trainNumber = document.getElementById('bookTrainNumber').value;
    const journeyDate = document.getElementById('bookJourneyDate').value;
    const travelClass = document.getElementById('bookTravelClass').value;
    const contactPhone = document.getElementById('contactPhone').value;
    const contactEmail = document.getElementById('contactEmail').value;

    const passengerRows = passengersList.querySelectorAll('.passenger-row');
    const passengers = [];

    passengerRows.forEach(row => {
      passengers.push({
        name: row.querySelector('.p-name').value.trim(),
        age: parseInt(row.querySelector('.p-age').value),
        gender: row.querySelector('.p-gender').value,
        berthPreference: row.querySelector('.p-berth').value
      });
    });

    const payload = {
      trainNumber,
      journeyDate,
      travelClass,
      contactPhone,
      contactEmail,
      passengers
    };

    try {
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        bookingModal.classList.add('hidden');
        showAlert(`Ticket booked successfully! PNR generated: ${data.booking.pnr}`, 'success');
        // Refresh train search results to reflect updated available seats
        searchTrains();
        // Display full ticket slip
        showTicketSlip(data.booking);
      } else {
        showAlert(data.message || 'Booking failed.', 'danger');
      }
    } catch (err) {
      console.error(err);
      showAlert('Failed to connect to backend during booking.', 'danger');
    }
  });

  // ==========================================
  // 5. OFFICIAL E-TICKET (ERS) SLIP RENDER
  // ==========================================

  function showTicketSlip(booking) {
    const isCancelled = booking.bookingStatus === 'CANCELLED';
    const statusColor = isCancelled ? '#c62828' : '#2e7d32';
    const statusBg = isCancelled ? '#ffebee' : '#e8f5e9';
    const ticketTitle = isCancelled ? 'Ticket Cancellation Receipt' : 'Electronic Reservation Slip (ERS)';

    ticketWatermarkText.innerHTML = `<i class="fa-solid fa-shield-check"></i> Verified Indian Railways ${ticketTitle}`;
    printTicketBtn.innerHTML = `<i class="fa-solid fa-print"></i> Print ${isCancelled ? 'Cancellation Receipt' : 'Ticket'}`;

    let passengerRowsHtml = '';
    booking.passengers.forEach((p, idx) => {
      passengerRowsHtml += `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${p.name}</strong></td>
          <td>${p.age}</td>
          <td>${p.gender}</td>
          <td>${p.berthPreference || 'No Preference'}</td>
          <td><strong style="color: #0a2540;">${p.seatNumber}</strong></td>
          <td><span class="badge ${p.status === 'CNF' ? 'badge-success' : 'badge-danger'}">${p.status === 'CNF' ? 'CONFIRMED' : 'CANCELLED'}</span></td>
        </tr>
      `;
    });

    const ticketHtml = `
      <div class="ticket-banner">
        <div class="ir-logo-banner">
          <h2><i class="fa-solid fa-train-subway"></i> INDIAN RAILWAYS</h2>
          <p>${ticketTitle} | IRCTC Standard Format</p>
        </div>
        <div class="pnr-stamp">
          <span class="pnr-badge-large">${booking.pnr}</span>
          <span class="pnr-status-tag" style="color: ${statusColor}; background: ${statusBg}; padding: 2px 8px; border-radius: 4px;">
            ● BOOKING STATUS: ${booking.bookingStatus}
          </span>
        </div>
      </div>

      <div class="ticket-grid-details">
        <div class="ticket-field">
          <span class="t-label">Train No. & Name</span>
          <span class="t-val">${booking.trainNumber} - ${booking.trainName}</span>
        </div>
        <div class="ticket-field">
          <span class="t-label">Date of Journey</span>
          <span class="t-val">${booking.journeyDate}</span>
        </div>
        <div class="ticket-field">
          <span class="t-label">Travel Class & Quota</span>
          <span class="t-val">${booking.travelClass} / ${booking.quota || 'GENERAL'}</span>
        </div>
        <div class="ticket-field">
          <span class="t-label">From Station</span>
          <span class="t-val">${booking.source}</span>
        </div>
        <div class="ticket-field">
          <span class="t-label">To Station</span>
          <span class="t-val">${booking.destination}</span>
        </div>
        <div class="ticket-field">
          <span class="t-label">Contact Mobile / Email</span>
          <span class="t-val">${booking.contactPhone}</span>
        </div>
      </div>

      ${isCancelled ? `
        <div class="alert alert-danger" role="status">
          <i class="fa-solid fa-circle-xmark"></i>
          This ticket has been cancelled. PNR ${booking.pnr} for Train ${booking.trainNumber} - ${booking.trainName}.
        </div>
      ` : ''}

      <table class="ticket-passengers-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Passenger Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Berth Pref</th>
            <th>Coach / Seat</th>
            <th>Booking Status</th>
          </tr>
        </thead>
        <tbody>
          ${passengerRowsHtml}
        </tbody>
      </table>

      <div class="ticket-footer-strip">
        <div>
          <span class="t-label">Total Passengers: <strong>${booking.totalPassengers}</strong></span>
          <span class="subtext" style="display:block;">Ticket stored in MongoDB document: <code>_id: ${booking._id || 'Generated'}</code></span>
        </div>
        <div style="text-align: right;">
          <span class="t-label">${isCancelled ? 'Ticket Amount' : 'Total Fare Paid'}</span>
          <span class="fare-paid-tag">₹${Number(booking.totalAmount).toLocaleString('en-IN')}</span>
        </div>
      </div>
    `;

    printableTicketArea.innerHTML = ticketHtml;
    ticketModal.classList.remove('hidden');
  }

  printTicketBtn.addEventListener('click', () => {
    window.print();
  });

  // ==========================================
  // 6. PNR ENQUIRY MODULE
  // ==========================================

  checkPnrBtn.addEventListener('click', () => {
    const pnr = pnrInput.value.trim();
    if (!pnr || pnr.length !== 10) {
      showAlert('Please enter a valid 10-digit PNR number.', 'danger');
      return;
    }
    fetchPnrStatus(pnr);
  });

  demoPnrChips.forEach(chip => {
    chip.addEventListener('click', () => {
      pnrInput.value = chip.dataset.pnr;
      fetchPnrStatus(chip.dataset.pnr);
    });
  });

  async function fetchPnrStatus(pnr) {
    pnrResultArea.innerHTML = `<div style="text-align: center; padding: 20px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Querying MongoDB for PNR: ${pnr}...</p></div>`;
    pnrResultArea.classList.remove('hidden');

    try {
      const res = await fetch(`${API_BASE}/api/bookings/pnr/${encodeURIComponent(pnr)}`);
      const data = await res.json();

      if (data.success) {
        renderPnrResult(data.booking);
      } else {
        pnrResultArea.innerHTML = `
          <div class="alert alert-danger">
            <i class="fa-solid fa-circle-exclamation"></i> ${data.message || 'No reservation record found for this PNR.'}
          </div>
        `;
      }
    } catch (err) {
      console.error(err);
      pnrResultArea.innerHTML = `<div class="alert alert-danger">Failed to fetch PNR status from server.</div>`;
    }
  }

  function renderPnrResult(booking) {
    const isCancelled = booking.bookingStatus === 'CANCELLED';
    const statusBadge = isCancelled
      ? '<span class="badge badge-danger">CANCELLED</span>'
      : '<span class="badge badge-success">CONFIRMED</span>';

    let passengersHtml = '';
    booking.passengers.forEach((p, idx) => {
      passengersHtml += `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${p.name}</strong></td>
          <td>${p.age}</td>
          <td>${p.gender}</td>
          <td><strong>${p.seatNumber}</strong></td>
          <td><span class="badge ${p.status === 'CNF' ? 'badge-success' : 'badge-danger'}">${p.status}</span></td>
        </tr>
      `;
    });

    pnrResultArea.innerHTML = `
      <div class="card" style="box-shadow: none; border-color: #cbd5e1; margin-bottom: 0;">
        <div class="flex-between" style="border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 16px;">
          <div>
            <h3>PNR: <strong>${booking.pnr}</strong></h3>
            <span class="subtext">Train: ${booking.trainNumber} - ${booking.trainName}</span>
          </div>
          <div>
            ${statusBadge}
          </div>
        </div>

        ${isCancelled ? `
          <div class="alert alert-danger" role="status">
            <i class="fa-solid fa-circle-xmark"></i>
            This ticket has been cancelled. PNR ${booking.pnr} for Train ${booking.trainNumber} - ${booking.trainName}.
          </div>
        ` : ''}

        <div class="grid-2col" style="margin-bottom: 16px;">
          <div>
            <p><strong>Route:</strong> ${booking.source} ➔ ${booking.destination}</p>
            <p><strong>Date of Journey:</strong> ${booking.journeyDate}</p>
            <p><strong>Class:</strong> ${booking.travelClass}</p>
          </div>
          <div>
            <p><strong>Contact:</strong> ${booking.contactPhone} | ${booking.contactEmail}</p>
            <p><strong>Total Fare:</strong> ₹${booking.totalAmount}</p>
            <p><strong>Booking Timestamp:</strong> ${new Date(booking.bookingDate || booking.createdAt).toLocaleString()}</p>
          </div>
        </div>

        <h4>Passenger Allocation</h4>
        <table class="data-table" style="margin-top: 8px;">
          <thead>
            <tr>
              <th>#</th>
              <th>Passenger Name</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Seat Number</th>
              <th>Current Status</th>
            </tr>
          </thead>
          <tbody>
            ${passengersHtml}
          </tbody>
        </table>

        <div style="margin-top: 16px; display: flex; gap: 10px;">
          <button class="btn btn-primary btn-sm" onclick="appViewTicket('${booking.pnr}')">
            <i class="fa-solid fa-receipt"></i> View e-Ticket Slip
          </button>
          ${!isCancelled ? `
            <button class="btn btn-danger btn-sm" onclick="appCancelFromPnr('${booking.pnr}')">
              <i class="fa-solid fa-ban"></i> Cancel This Ticket
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }

  // ==========================================
  // 7. CANCELLATION MODULE
  // ==========================================

  fetchCancelBtn.addEventListener('click', () => {
    const pnr = cancelPnrInput.value.trim();
    if (!pnr || pnr.length !== 10) {
      showAlert('Please enter a valid 10-digit PNR to cancel.', 'danger');
      return;
    }
    fetchForCancellation(pnr);
  });

  async function fetchForCancellation(pnr) {
    cancelDetailsArea.innerHTML = `<div style="text-align: center; padding: 20px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Looking up booking in MongoDB...</p></div>`;
    cancelDetailsArea.classList.remove('hidden');

    try {
      const res = await fetch(`${API_BASE}/api/bookings/pnr/${encodeURIComponent(pnr)}`);
      const data = await res.json();

      if (data.success) {
        const b = data.booking;
        if (b.bookingStatus === 'CANCELLED') {
          cancelDetailsArea.innerHTML = `
            <div class="alert alert-warning">
              <i class="fa-solid fa-triangle-exclamation"></i> Ticket with PNR <strong>${b.pnr}</strong> is ALREADY CANCELLED.
              <button id="printExistingCancellationReceiptBtn" class="btn btn-primary btn-sm" style="margin-left: 12px;">
                <i class="fa-solid fa-print"></i> View / Print Receipt
              </button>
            </div>
          `;
          document.getElementById('printExistingCancellationReceiptBtn').addEventListener('click', () => showTicketSlip(b));
          return;
        }

        cancelDetailsArea.innerHTML = `
          <div class="card" style="box-shadow: none; border-color: #ef9a9a; background: #fffbfa;">
            <h3 style="color: #c62828;"><i class="fa-solid fa-triangle-exclamation"></i> Confirm Ticket Cancellation</h3>
            <p class="subtext">Cancelling this ticket will update MongoDB status to 'CANCELLED' and restore ${b.totalPassengers} seat(s) back to Train ${b.trainNumber}.</p>
            
            <div style="margin: 16px 0; background: #ffffff; padding: 14px; border-radius: 6px; border: 1px solid #e2e8f0;">
              <p><strong>PNR:</strong> ${b.pnr}</p>
              <p><strong>Train:</strong> ${b.trainNumber} - ${b.trainName}</p>
              <p><strong>Route:</strong> ${b.source} ➔ ${b.destination}</p>
              <p><strong>Date:</strong> ${b.journeyDate} | <strong>Class:</strong> ${b.travelClass}</p>
              <p><strong>Passengers (${b.totalPassengers}):</strong> ${b.passengers.map(p => `${p.name} (${p.seatNumber})`).join(', ')}</p>
              <p><strong>Refundable Amount:</strong> ₹${b.totalAmount}</p>
            </div>

            <button id="executeCancelBtn" class="btn btn-danger btn-lg">
              <i class="fa-solid fa-ban"></i> Proceed with Cancellation
            </button>
          </div>
        `;

        document.getElementById('executeCancelBtn').addEventListener('click', () => executeCancellation(b.pnr));
      } else {
        cancelDetailsArea.innerHTML = `<div class="alert alert-danger">${data.message}</div>`;
      }
    } catch (err) {
      cancelDetailsArea.innerHTML = `<div class="alert alert-danger">Server error while querying booking.</div>`;
    }
  }

  async function executeCancellation(pnr) {
    try {
      const res = await fetch(`${API_BASE}/api/bookings/cancel/${encodeURIComponent(pnr)}`, { method: 'POST' });
      const data = await res.json();

      if (data.success) {
        const booking = data.booking;
        cancelDetailsArea.innerHTML = `
          <div class="card" style="box-shadow: none; border-color: #a5d6a7;">
            <div class="alert alert-success" role="status">
              <i class="fa-solid fa-circle-check"></i> ${data.message}
            </div>
            <p><strong>PNR:</strong> ${booking.pnr}</p>
            <p><strong>Train:</strong> ${booking.trainNumber} - ${booking.trainName}</p>
            <p><strong>Route:</strong> ${booking.source} ➔ ${booking.destination}</p>
            <button id="printCancellationReceiptBtn" class="btn btn-primary btn-sm" style="margin-top: 12px;">
              <i class="fa-solid fa-print"></i> View / Print Cancellation Receipt
            </button>
          </div>
        `;
        document.getElementById('printCancellationReceiptBtn').addEventListener('click', () => showTicketSlip(booking));
        showAlert(`PNR ${pnr} has been successfully cancelled in MongoDB.`, 'success');
        // Refresh stats
        fetchAdminStats();
      } else {
        showAlert(data.message || 'Cancellation failed', 'danger');
      }
    } catch (err) {
      console.error(err);
      showAlert('Failed to connect to backend.', 'danger');
    }
  }

  // ==========================================
  // 8. ALL BOOKINGS (MASTER TABLE)
  // ==========================================

  refreshBookingsBtn.addEventListener('click', fetchAllBookings);

  async function fetchAllBookings() {
    allBookingsTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 20px;"><i class="fa-solid fa-spinner fa-spin"></i> Loading MongoDB records...</td></tr>`;

    try {
      const res = await fetch(`${API_BASE}/api/bookings`);
      const data = await res.json();

      if (data.success && data.bookings.length) {
        let html = '';
        data.bookings.forEach(b => {
          const isCan = b.bookingStatus === 'CANCELLED';
          const badge = isCan ? '<span class="badge badge-danger">CANCELLED</span>' : '<span class="badge badge-success">CONFIRMED</span>';
          const passengerNames = b.passengers.map(p => `${p.name} (${p.seatNumber})`).join(', ');

          html += `
            <tr>
              <td><strong>${b.pnr}</strong></td>
              <td>${b.trainNumber} - ${b.trainName}</td>
              <td>${b.source} ➔ ${b.destination}</td>
              <td>${b.journeyDate}</td>
              <td>${b.travelClass}</td>
              <td title="${passengerNames}">${passengerNames.length > 25 ? passengerNames.substring(0, 25) + '...' : passengerNames}</td>
              <td><strong>₹${b.totalAmount}</strong></td>
              <td>${badge}</td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="appViewTicket('${b.pnr}')" title="View Ticket"><i class="fa-solid fa-eye"></i></button>
                ${!isCan ? `<button class="btn btn-outline btn-sm" style="color:#c62828;" onclick="appCancelFromPnr('${b.pnr}')" title="Cancel Ticket"><i class="fa-solid fa-ban"></i></button>` : ''}
              </td>
            </tr>
          `;
        });
        allBookingsTableBody.innerHTML = html;
      } else {
        allBookingsTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 20px;">No bookings found in MongoDB.</td></tr>`;
      }
    } catch (err) {
      console.error(err);
      allBookingsTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Failed to load bookings from server.</td></tr>`;
    }
  }

  // ==========================================
  // 9. DATABASE STATS & RESEED
  // ==========================================

  async function fetchAdminStats() {
    try {
      const res = await fetch(`${API_BASE}/api/admin/stats`);
      const data = await res.json();

      if (data.success) {
        const s = data.stats;
        document.getElementById('statTrains').textContent = s.totalTrains;
        document.getElementById('statBookings').textContent = s.totalBookings;
        document.getElementById('statConfirmed').textContent = s.confirmedBookings;
        document.getElementById('statCancelled').textContent = s.cancelledBookings;
        document.getElementById('statRevenue').textContent = `₹${s.totalRevenue.toLocaleString('en-IN')}`;
      }
    } catch (err) {
      console.error('Stats error:', err);
    }
  }

  reseedDbBtn.addEventListener('click', async () => {
    if (!confirm('Are you sure you want to reset and re-seed the MongoDB database with initial sample records?')) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/admin/reset`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showAlert('MongoDB database successfully reset & re-seeded with demo records!', 'success');
        fetchAdminStats();
        searchTrains();
      }
    } catch (err) {
      showAlert('Failed to reset database.', 'danger');
    }
  });

  // Global helper for ticket viewing and cancellation from tables
  window.appViewTicket = async (pnr) => {
    try {
      const res = await fetch(`${API_BASE}/api/bookings/pnr/${encodeURIComponent(pnr)}`);
      const data = await res.json();
      if (data.success) {
        showTicketSlip(data.booking);
      }
    } catch (err) {
      showAlert('Could not open ticket slip.', 'danger');
    }
  };

  window.appCancelFromPnr = (pnr) => {
    // Switch to cancel tab
    document.querySelector('.nav-btn[data-tab="tab-cancel"]').click();
    cancelPnrInput.value = pnr;
    fetchForCancellation(pnr);
  };

  // Helper alert
  function showAlert(msg, type = 'info') {
    alertBox.className = `alert alert-${type}`;
    alertBox.innerHTML = msg;
    alertBox.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      alertBox.classList.add('hidden');
    }, 5000);
  }

  // Initial load
  searchTrains();
  fetchAdminStats();
});
