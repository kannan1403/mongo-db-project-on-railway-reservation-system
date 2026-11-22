# RAILWAY RESERVATION SYSTEM USING MONGODB
**CS22311 - Database Management System Laboratory Mini-Project**  
**Register No:** 2127250501100

---

## 📌 Project Overview
The **Railway Reservation System** is a full-stack, responsive web application developed for college DBMS laboratory mini-project evaluation. It demonstrates essential NoSQL database concepts using **MongoDB**, combined with a **Node.js + Express.js** backend and a clean, responsive **HTML5 + CSS3 + Vanilla JavaScript** frontend.

---

## 🛠️ Technology Stack
- **Frontend:** HTML5, CSS3 (Indian Railways IRCTC Theme), Modern Vanilla JavaScript (Fetch API)
- **Backend:** Node.js, Express.js (RESTful APIs)
- **Database:** MongoDB (via Mongoose ODM) with collections for `trains` and `bookings`
- **Development Tools:** Visual Studio Code, MongoDB Compass, Modern Web Browser, npm

---

## 🚀 Key Features Implemented
1. **Train Search:** Search trains by source station, destination station, journey date, and travel class.
2. **Real-time Seat Availability:** Live seat counts across travel classes (`1A`, `2A`, `3A`, `SL`, `CC`).
3. **Instant Ticket Booking:** Dynamic multi-passenger intake (up to 4 passengers) with berth preferences.
4. **Unique 10-Digit PNR Generation:** Auto-generated, indexed PNR numbers stored in MongoDB.
5. **Atomic Seat Allocation & Deduction:** Real-time seat decrements on booking via MongoDB `$inc`.
6. **Official Electronic Reservation Slip (ERS):** Printable IRCTC-style e-ticket confirmation with coach and seat allocations (`B1-19`, `B3-21`).
7. **PNR Status Enquiry:** Live status retrieval from MongoDB `bookings` collection.
8. **Ticket Cancellation & Seat Recovery:** Instant status update to `CANCELLED` and atomic seat restoration in MongoDB.
9. **Master Bookings Registry:** View all reservation records in the database.
10. **MongoDB Explorer & Viva Demo Panel:** Live metrics and schema inspector demonstrating MongoDB aggregation pipelines (`$group`, `$match`).

---

## 📂 Directory Structure
```
d:\dbms lab project\
├── package.json               # Project manifest & npm scripts
├── server.js                  # Express.js REST API server & static hosting
├── db.js                      # MongoDB connection manager (with embedded mongod)
├── seed.js                    # Sample trains and bookings seed dataset
├── models\
│   ├── Train.js               # Mongoose schema for trains & class-wise seats
│   └── Booking.js             # Mongoose schema for bookings with PNR index
├── public\
│   ├── index.html             # Single-page application user interface
│   ├── css\
│   │   └── style.css          # IRCTC-inspired responsive design
│   └── js\
│       └── app.js             # Client-side API caller & DOM controller
├── screenshots\               # High-res output screenshots of running application
├── code_screenshots\          # VS Code syntax-highlighted code images
├── scripts\
│   ├── capture_all_screenshots.js    # Automated browser screenshot capture script
│   ├── generate_vscode_screenshots.js # VS Code syntax highlighting generator
│   └── generate_report_pdf.js        # 12-page laboratory record PDF generator
├── Railway_Reservation_System_Mini_Project.pdf # Final academic laboratory report
└── README.md                  # Project documentation & viva guide
```

---

## ⚡ How to Run the Website Locally

1. Open PowerShell or Command Prompt in the project folder:
   ```powershell
   cd "d:\dbms lab project"
   ```

2. Start the application:
   ```powershell
   npm start
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🎓 Laboratory Viva Questions & Answers

### Q1: Why did you choose MongoDB for this Railway Reservation System?
**Answer:** MongoDB is a flexible document-oriented NoSQL database. It allows storing complex, hierarchical railway data—such as multiple travel classes inside a train document, and multiple passengers inside a single booking document—without requiring complex multi-table SQL joins.

### Q2: What collections exist in your database?
**Answer:**
1. `trains`: Stores train schedules, routes, and an array of class objects containing fares, total seats, and real-time available seats.
2. `bookings`: Stores reservation documents, uniquely indexed by a 10-digit `pnr`, with embedded passenger subdocuments, journey details, and status.

### Q3: How do you handle concurrency and seat updates?
**Answer:** We use MongoDB's atomic operator `$inc`. When a ticket with $N$ passengers is booked, we execute:
```javascript
await Train.updateOne(
  { trainNumber, 'classes.className': travelClass },
  { $inc: { 'classes.$.availableSeats': -passengerCount } }
);
```
Upon cancellation, we restore seats by atomically incrementing:
```javascript
await Train.updateOne(
  { trainNumber: booking.trainNumber, 'classes.className': booking.travelClass },
  { $inc: { 'classes.$.availableSeats': booking.totalPassengers } }
);
```

### Q4: How is PNR uniqueness guaranteed?
**Answer:** The `pnr` field in the `Booking` schema is defined with `unique: true, index: true`. MongoDB builds a unique index to ensure fast $O(1)$ lookups and prevent duplicate PNR generation.

---
**Report Generated:** [Railway_Reservation_System_Mini_Project.pdf](file:///d:/dbms%20lab%20project/Railway_Reservation_System_Mini_Project.pdf) (12 Pages)
