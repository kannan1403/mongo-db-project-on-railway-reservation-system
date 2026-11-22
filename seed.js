const Train = require('./models/Train');
const Booking = require('./models/Booking');
const User = require('./models/User');

const seedTrains = [
  {
    trainNumber: '12626',
    trainName: 'KERALA SF EXPRESS',
    source: 'NEW DELHI (NDLS)',
    destination: 'CHENNAI CENTRAL (MAS)',
    departureTime: '20:10',
    arrivalTime: '04:30 (Day 3)',
    duration: '32h 20m',
    runsOn: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { className: '1A', classFullName: 'AC First Class', fare: 4120, totalSeats: 24, availableSeats: 16 },
      { className: '2A', classFullName: 'AC 2 Tier', fare: 2480, totalSeats: 48, availableSeats: 32 },
      { className: '3A', classFullName: 'AC 3 Tier', fare: 1720, totalSeats: 72, availableSeats: 54 },
      { className: 'SL', classFullName: 'Sleeper Class', fare: 685, totalSeats: 120, availableSeats: 88 }
    ]
  },
  {
    trainNumber: '12952',
    trainName: 'MUMBAI TEJAS RAJDHANI',
    source: 'NEW DELHI (NDLS)',
    destination: 'MUMBAI CENTRAL (MMCT)',
    departureTime: '16:55',
    arrivalTime: '08:35',
    duration: '15h 40m',
    runsOn: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { className: '1A', classFullName: 'AC First Class', fare: 4750, totalSeats: 20, availableSeats: 12 },
      { className: '2A', classFullName: 'AC 2 Tier', fare: 3100, totalSeats: 50, availableSeats: 28 },
      { className: '3A', classFullName: 'AC 3 Tier', fare: 2250, totalSeats: 80, availableSeats: 45 }
    ]
  },
  {
    trainNumber: '22692',
    trainName: 'BENGALURU RAJDHANI EXP',
    source: 'NEW DELHI (NDLS)',
    destination: 'BENGALURU CITY (SBC)',
    departureTime: '20:45',
    arrivalTime: '05:20 (Day 3)',
    duration: '32h 35m',
    runsOn: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { className: '1A', classFullName: 'AC First Class', fare: 4950, totalSeats: 18, availableSeats: 10 },
      { className: '2A', classFullName: 'AC 2 Tier', fare: 3250, totalSeats: 46, availableSeats: 22 },
      { className: '3A', classFullName: 'AC 3 Tier', fare: 2350, totalSeats: 75, availableSeats: 40 }
    ]
  },
  {
    trainNumber: '12008',
    trainName: 'MYSURU SHATABDI EXP',
    source: 'CHENNAI CENTRAL (MAS)',
    destination: 'BENGALURU CITY (SBC)',
    departureTime: '06:00',
    arrivalTime: '10:50',
    duration: '04h 50m',
    runsOn: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { className: 'EC', classFullName: 'Executive Chair Car', fare: 1850, totalSeats: 40, availableSeats: 25 },
      { className: 'CC', classFullName: 'AC Chair Car', fare: 980, totalSeats: 120, availableSeats: 78 }
    ]
  },
  {
    trainNumber: '12840',
    trainName: 'HOWRAH MAIL',
    source: 'CHENNAI CENTRAL (MAS)',
    destination: 'HOWRAH JUNCTION (HWH)',
    departureTime: '23:45',
    arrivalTime: '03:50 (Day 3)',
    duration: '28h 05m',
    runsOn: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { className: '2A', classFullName: 'AC 2 Tier', fare: 2650, totalSeats: 45, availableSeats: 30 },
      { className: '3A', classFullName: 'AC 3 Tier', fare: 1840, totalSeats: 70, availableSeats: 48 },
      { className: 'SL', classFullName: 'Sleeper Class', fare: 710, totalSeats: 130, availableSeats: 95 }
    ]
  },
  {
    trainNumber: '12675',
    trainName: 'KOVAI SUPERFAST EXP',
    source: 'CHENNAI CENTRAL (MAS)',
    destination: 'COIMBATORE JN (CBE)',
    departureTime: '06:10',
    arrivalTime: '14:05',
    duration: '07h 55m',
    runsOn: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { className: 'CC', classFullName: 'AC Chair Car', fare: 730, totalSeats: 90, availableSeats: 62 },
      { className: '2S', classFullName: 'Second Sitting', fare: 215, totalSeats: 150, availableSeats: 110 }
    ]
  },
  {
    trainNumber: '12164',
    trainName: 'CHENNAI EXPRESS',
    source: 'MUMBAI CENTRAL (MMCT)',
    destination: 'CHENNAI CENTRAL (MAS)',
    departureTime: '00:40',
    arrivalTime: '05:15 (Day 2)',
    duration: '28h 35m',
    runsOn: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { className: '2A', classFullName: 'AC 2 Tier', fare: 2520, totalSeats: 42, availableSeats: 26 },
      { className: '3A', classFullName: 'AC 3 Tier', fare: 1750, totalSeats: 68, availableSeats: 44 },
      { className: 'SL', classFullName: 'Sleeper Class', fare: 655, totalSeats: 115, availableSeats: 82 }
    ]
  }
];

const seedBookings = [
  {
    pnr: '4238910542',
    trainNumber: '12626',
    trainName: 'KERALA SF EXPRESS',
    source: 'NEW DELHI (NDLS)',
    destination: 'CHENNAI CENTRAL (MAS)',
    journeyDate: '2026-10-05',
    travelClass: '3A',
    quota: 'GENERAL',
    passengers: [
      { name: 'Rahul Sharma', age: 28, gender: 'Male', berthPreference: 'Lower', seatNumber: 'B3-21', status: 'CNF' },
      { name: 'Priya Sharma', age: 26, gender: 'Female', berthPreference: 'Middle', seatNumber: 'B3-22', status: 'CNF' }
    ],
    contactPhone: '9876543210',
    contactEmail: 'rahul.sharma@example.com',
    totalPassengers: 2,
    totalAmount: 3440,
    bookingStatus: 'CONFIRMED',
    bookingDate: new Date('2026-09-20T10:15:00Z')
  },
  {
    pnr: '8120493821',
    trainNumber: '12952',
    trainName: 'MUMBAI TEJAS RAJDHANI',
    source: 'NEW DELHI (NDLS)',
    destination: 'MUMBAI CENTRAL (MMCT)',
    journeyDate: '2026-10-08',
    travelClass: '2A',
    quota: 'GENERAL',
    passengers: [
      { name: 'Amit Verma', age: 34, gender: 'Male', berthPreference: 'Side Lower', seatNumber: 'A1-15', status: 'CNF' }
    ],
    contactPhone: '9123456789',
    contactEmail: 'amit.verma@example.com',
    totalPassengers: 1,
    totalAmount: 3100,
    bookingStatus: 'CONFIRMED',
    bookingDate: new Date('2026-09-22T14:30:00Z')
  },
  {
    pnr: '3195028471',
    trainNumber: '12008',
    trainName: 'MYSURU SHATABDI EXP',
    source: 'CHENNAI CENTRAL (MAS)',
    destination: 'BENGALURU CITY (SBC)',
    journeyDate: '2026-09-30',
    travelClass: 'CC',
    quota: 'GENERAL',
    passengers: [
      { name: 'Vikram Singh', age: 41, gender: 'Male', berthPreference: 'Window', seatNumber: 'C2-45', status: 'CAN' }
    ],
    contactPhone: '9845123670',
    contactEmail: 'vikram.singh@example.com',
    totalPassengers: 1,
    totalAmount: 980,
    bookingStatus: 'CANCELLED',
    bookingDate: new Date('2026-09-18T09:00:00Z')
  }
];

const seedUsers = [
  {
    userId: 'USR001',
    name: 'Demo Passenger',
    email: 'passenger@example.com',
    phone: '9876543210',
    walletBalance: 15000,
    transactions: [
      {
        type: 'CREDIT',
        amount: 15000,
        description: 'Initial wallet top-up (Demo)',
        pnr: null,
        balanceAfter: 15000
      }
    ]
  }
];

async function seedData() {
  try {
    await Train.deleteMany({});
    await Booking.deleteMany({});
    await User.deleteMany({});

    await Train.insertMany(seedTrains);
    await Booking.insertMany(seedBookings);
    await User.insertMany(seedUsers);

    console.log('Database seeded successfully: 7 trains, 3 bookings, and 1 demo user inserted.');
  } catch (err) {
    console.error('Failed to seed database:', err);
  }
}

module.exports = { seedData, seedTrains, seedBookings, seedUsers };

if (require.main === module) {
  const { connectDB, closeDB } = require('./db');
  (async () => {
    try {
      await connectDB();
      await seedData();
      await closeDB();
      process.exit(0);
    } catch (err) {
      console.error('Seeding failed:', err);
      process.exit(1);
    }
  })();
}
