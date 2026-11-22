const mongoose = require('mongoose');

const classDetailSchema = new mongoose.Schema({
  className: { type: String, required: true }, // e.g. 1A, 2A, 3A, SL, CC
  classFullName: { type: String, required: true }, // AC First Class, AC 2 Tier, etc.
  fare: { type: Number, required: true },
  totalSeats: { type: Number, required: true },
  availableSeats: { type: Number, required: true }
});

const trainSchema = new mongoose.Schema({
  trainNumber: { type: String, required: true, unique: true, index: true },
  trainName: { type: String, required: true },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  departureTime: { type: String, required: true },
  arrivalTime: { type: String, required: true },
  duration: { type: String, required: true },
  runsOn: [{ type: String }],
  classes: [classDetailSchema]
}, { timestamps: true });

module.exports = mongoose.model('Train', trainSchema);
