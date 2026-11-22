const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('./db');
const Train = require('./models/Train');
const Booking = require('./models/Booking');
const User = require('./models/User');
const { seedData } = require('./seed');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Helper: Generate random 10-digit PNR
function generatePNR() {
  const prefix = Math.floor(200 + Math.random() * 700); // 3 digits
  const suffix = Math.floor(1000000 + Math.random() * 9000000); // 7 digits
  return `${prefix}${suffix}`;
}

// Helper: Coach prefix based on class
function getCoachPrefix(className) {
  switch (className) {
    case '1A': return 'H1';
    case '2A': return 'A1';
    case '3A': return 'B1';
    case 'SL': return 'S1';
    case 'CC': return 'C1';
    case 'EC': return 'E1';
    case '2S': return 'D1';
    default: return 'G1';
  }
}

// ==========================================
// 1. STATIONS & TRAIN ROUTES
// ==========================================

// Get all unique stations
app.get('/api/stations', async (req, res) => {
  try {
    const trains = await Train.find({}, 'source destination');
    const stationSet = new Set();
    trains.forEach(t => {
      stationSet.add(t.source);
      stationSet.add(t.destination);
    });
    res.json({ success: true, stations: Array.from(stationSet).sort() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Search trains by source, destination, and travel date
app.get('/api/trains/search', async (req, res) => {
  try {
    const { source, destination, date, travelClass } = req.query;
    const query = {};

    function escapeRegex(text) {
      return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    }

    if (source) {
      query.source = { $regex: new RegExp(escapeRegex(source.trim()), 'i') };
    }
    if (destination) {
      query.destination = { $regex: new RegExp(escapeRegex(destination.trim()), 'i') };
    }

    let trains = await Train.find(query);

    // If specific class requested, filter classes
    if (travelClass && travelClass !== 'ALL') {
      trains = trains.filter(t => t.classes.some(c => c.className === travelClass));
    }

    res.json({
      success: true,
      count: trains.length,
      trains
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all trains
app.get('/api/trains', async (req, res) => {
  try {
    const trains = await Train.find();
    res.json({ success: true, count: trains.length, trains });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get single train by trainNumber
app.get('/api/trains/:trainNumber', async (req, res) => {
  try {
    const train = await Train.findOne({ trainNumber: req.params.trainNumber });
    if (!train) {
      return res.status(404).json({ success: false, message: 'Train not found' });
    }
    res.json({ success: true, train });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 2. BOOKING OPERATIONS (CREATE & READ)
// ==========================================

// Create a new reservation (Book Ticket)
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      trainNumber,
      journeyDate,
      travelClass,
      passengers,
      contactPhone,
      contactEmail
    } = req.body;

    if (!trainNumber || !journeyDate || !travelClass || !passengers || !passengers.length) {
      return res.status(400).json({
        success: false,
        message: 'Missing required booking details (trainNumber, journeyDate, travelClass, passengers)'
      });
    }

    // Find train in MongoDB
    const train = await Train.findOne({ trainNumber });
    if (!train) {
      return res.status(404).json({ success: false, message: 'Invalid train number' });
    }

    // Find selected class
    const classInfo = train.classes.find(c => c.className === travelClass);
    if (!classInfo) {
      return res.status(400).json({ success: false, message: 'Selected travel class not available on this train' });
    }

    const passengerCount = passengers.length;
    if (classInfo.availableSeats < passengerCount) {
      return res.status(400).json({
        success: false,
        message: `Only ${classInfo.availableSeats} seats available. Cannot book for ${passengerCount} passengers.`
      });
    }

    // Generate unique PNR
    let pnr = generatePNR();
    while (await Booking.findOne({ pnr })) {
      pnr = generatePNR();
    }

    // Allocate seats
    const coachPrefix = getCoachPrefix(travelClass);
    const allocatedPassengers = passengers.map((p, idx) => {
      const seatNo = classInfo.totalSeats - classInfo.availableSeats + idx + 1;
      return {
        name: p.name.trim(),
        age: Number(p.age),
        gender: p.gender,
        berthPreference: p.berthPreference || 'No Preference',
        seatNumber: `${coachPrefix}-${seatNo}`,
        status: 'CNF'
      };
    });

    const totalAmount = classInfo.fare * passengerCount;

    // Atomically decrement available seats in Train collection
    await Train.updateOne(
      { trainNumber, 'classes.className': travelClass },
      { $inc: { 'classes.$.availableSeats': -passengerCount } }
    );

    // Insert booking record into Booking collection
    const booking = new Booking({
      pnr,
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      source: train.source,
      destination: train.destination,
      journeyDate,
      travelClass,
      quota: 'GENERAL',
      passengers: allocatedPassengers,
      contactPhone,
      contactEmail,
      totalPassengers: passengerCount,
      totalAmount,
      bookingStatus: 'CONFIRMED'
    });

    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Ticket successfully booked!',
      booking
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Retrieve booking by PNR (Read operation)
app.get('/api/bookings/pnr/:pnr', async (req, res) => {
  try {
    const booking = await Booking.findOne({ pnr: req.params.pnr.trim() });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `No booking found for PNR: ${req.params.pnr}`
      });
    }
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 3. TICKET CANCELLATION (UPDATE & RESTORE)
// ==========================================

// Cancel booking by PNR
app.post('/api/bookings/cancel/:pnr', async (req, res) => {
  try {
    const booking = await Booking.findOne({ pnr: req.params.pnr.trim() });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `No booking found for PNR: ${req.params.pnr}`
      });
    }

    if (booking.bookingStatus === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        message: 'This ticket has already been cancelled.'
      });
    }

    // Update booking status
    booking.bookingStatus = 'CANCELLED';
    booking.passengers.forEach(p => {
      p.status = 'CAN';
    });
    await booking.save();

    // Increment available seats back in Train collection
    await Train.updateOne(
      { trainNumber: booking.trainNumber, 'classes.className': booking.travelClass },
      { $inc: { 'classes.$.availableSeats': booking.totalPassengers } }
    );

    res.json({
      success: true,
      message: 'Ticket cancelled successfully. Seats have been restored in MongoDB.',
      booking
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 4. ADMIN & VIVA DEMO PANEL (STATS & RESET)
// ==========================================

// Get system statistics for MongoDB collection demonstration
app.get('/api/admin/stats', async (req, res) => {
  try {
    const totalTrains = await Train.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const confirmedBookings = await Booking.countDocuments({ bookingStatus: 'CONFIRMED' });
    const cancelledBookings = await Booking.countDocuments({ bookingStatus: 'CANCELLED' });

    // Aggregation: Total Revenue collected
    const revenueAgg = await Booking.aggregate([
      { $match: { bookingStatus: 'CONFIRMED' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueAgg.length ? revenueAgg[0].totalRevenue : 0;

    res.json({
      success: true,
      stats: {
        totalTrains,
        totalBookings,
        confirmedBookings,
        cancelledBookings,
        totalRevenue
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Reset and reseed database
app.post('/api/admin/reset', async (req, res) => {
  try {
    await seedData();
    res.json({ success: true, message: 'Database reset and re-seeded with demo records!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5. WALLET / BALANCE INTEGRATION
// ==========================================

// Get wallet balance & transaction history for a user
app.get('/api/wallet/:userId', async (req, res) => {
  try {
    let user = await User.findOne({ userId: req.params.userId });
    if (!user) {
      // Auto-create a wallet for first-time user
      user = new User({
        userId: req.params.userId,
        name: 'Demo Passenger',
        email: 'passenger@example.com',
        phone: '9876543210',
        walletBalance: 0,
        transactions: []
      });
      await user.save();
    }
    res.json({ success: true, wallet: { userId: user.userId, name: user.name, balance: user.walletBalance, transactions: user.transactions.slice(-20).reverse() } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Top-up wallet balance
app.post('/api/wallet/:userId/topup', async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid top-up amount. Must be a positive number.' });
    }
    const topupAmount = Number(amount);

    let user = await User.findOne({ userId: req.params.userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User wallet not found.' });
    }

    user.walletBalance += topupAmount;
    user.transactions.push({
      type: 'CREDIT',
      amount: topupAmount,
      description: `Wallet top-up of ₹${topupAmount}`,
      pnr: null,
      balanceAfter: user.walletBalance
    });
    await user.save();

    res.json({
      success: true,
      message: `₹${topupAmount} added to wallet successfully!`,
      newBalance: user.walletBalance
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Book ticket WITH wallet balance deduction
app.post('/api/bookings/wallet', async (req, res) => {
  try {
    const {
      userId,
      trainNumber,
      journeyDate,
      travelClass,
      passengers,
      contactPhone,
      contactEmail
    } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required for wallet booking.' });
    }
    if (!trainNumber || !journeyDate || !travelClass || !passengers || !passengers.length) {
      return res.status(400).json({
        success: false,
        message: 'Missing required booking details (trainNumber, journeyDate, travelClass, passengers)'
      });
    }

    // Find user wallet
    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User wallet not found. Please create a wallet first.' });
    }

    // Find train
    const train = await Train.findOne({ trainNumber });
    if (!train) {
      return res.status(404).json({ success: false, message: 'Invalid train number' });
    }

    const classInfo = train.classes.find(c => c.className === travelClass);
    if (!classInfo) {
      return res.status(400).json({ success: false, message: 'Selected travel class not available on this train' });
    }

    const passengerCount = passengers.length;
    if (classInfo.availableSeats < passengerCount) {
      return res.status(400).json({
        success: false,
        message: `Only ${classInfo.availableSeats} seats available. Cannot book for ${passengerCount} passengers.`
      });
    }

    const totalAmount = classInfo.fare * passengerCount;

    // Check wallet balance
    if (user.walletBalance < totalAmount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient wallet balance. Required: ₹${totalAmount}, Available: ₹${user.walletBalance}. Please top-up your wallet.`,
        required: totalAmount,
        available: user.walletBalance
      });
    }

    // Generate unique PNR
    let pnr = generatePNR();
    while (await Booking.findOne({ pnr })) {
      pnr = generatePNR();
    }

    // Allocate seats
    const coachPrefix = getCoachPrefix(travelClass);
    const allocatedPassengers = passengers.map((p, idx) => {
      const seatNo = classInfo.totalSeats - classInfo.availableSeats + idx + 1;
      return {
        name: p.name.trim(),
        age: Number(p.age),
        gender: p.gender,
        berthPreference: p.berthPreference || 'No Preference',
        seatNumber: `${coachPrefix}-${seatNo}`,
        status: 'CNF'
      };
    });

    // Atomically decrement seats
    await Train.updateOne(
      { trainNumber, 'classes.className': travelClass },
      { $inc: { 'classes.$.availableSeats': -passengerCount } }
    );

    // Deduct from wallet & record transaction
    user.walletBalance -= totalAmount;
    user.transactions.push({
      type: 'DEBIT',
      amount: totalAmount,
      description: `Ticket booked: ${train.trainName} (${travelClass}) | PNR: ${pnr}`,
      pnr,
      balanceAfter: user.walletBalance
    });
    await user.save();

    // Create booking record
    const booking = new Booking({
      pnr,
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      source: train.source,
      destination: train.destination,
      journeyDate,
      travelClass,
      quota: 'GENERAL',
      passengers: allocatedPassengers,
      contactPhone: contactPhone || user.phone,
      contactEmail: contactEmail || user.email,
      totalPassengers: passengerCount,
      totalAmount,
      bookingStatus: 'CONFIRMED'
    });
    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Ticket booked successfully! Wallet debited.',
      booking,
      newWalletBalance: user.walletBalance
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Cancel ticket WITH wallet refund
app.post('/api/bookings/cancel-refund/:pnr', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required for wallet refund cancellation.' });
    }

    const booking = await Booking.findOne({ pnr: req.params.pnr.trim() });
    if (!booking) {
      return res.status(404).json({ success: false, message: `No booking found for PNR: ${req.params.pnr}` });
    }
    if (booking.bookingStatus === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'This ticket has already been cancelled.' });
    }

    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User wallet not found.' });
    }

    // Update booking status
    booking.bookingStatus = 'CANCELLED';
    booking.passengers.forEach(p => { p.status = 'CAN'; });
    await booking.save();

    // Restore seats
    await Train.updateOne(
      { trainNumber: booking.trainNumber, 'classes.className': booking.travelClass },
      { $inc: { 'classes.$.availableSeats': booking.totalPassengers } }
    );

    // Refund to wallet
    user.walletBalance += booking.totalAmount;
    user.transactions.push({
      type: 'CREDIT',
      amount: booking.totalAmount,
      description: `Refund for cancelled ticket | PNR: ${booking.pnr}`,
      pnr: booking.pnr,
      balanceAfter: user.walletBalance
    });
    await user.save();

    res.json({
      success: true,
      message: `Ticket cancelled. ₹${booking.totalAmount} refunded to your wallet.`,
      booking,
      refundAmount: booking.totalAmount,
      newWalletBalance: user.walletBalance
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


async function startServer() {
  try {
    await connectDB();
    await seedData();

    const server = app.listen(PORT, () => {
      console.log(`Railway Reservation System running on http://localhost:${PORT}`);
    });
    return server;
  } catch (err) {
    console.error('Failed to start server:', err);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
