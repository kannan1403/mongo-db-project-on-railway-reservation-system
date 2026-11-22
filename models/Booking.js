const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
  berthPreference: { type: String, default: 'No Preference' },
  seatNumber: { type: String, required: true },
  status: { type: String, default: 'CNF' } // Confirmed
});

const bookingSchema = new mongoose.Schema({
  pnr: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true 
  },
  trainNumber: { type: String, required: true },
  trainName: { type: String, required: true },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  journeyDate: { type: String, required: true },
  travelClass: { type: String, required: true },
  quota: { type: String, default: 'GENERAL' },
  passengers: [passengerSchema],
  contactPhone: { type: String, required: true },
  contactEmail: { type: String, required: true },
  totalPassengers: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  bookingStatus: { 
    type: String, 
    enum: ['CONFIRMED', 'CANCELLED'], 
    default: 'CONFIRMED' 
  },
  bookingDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
