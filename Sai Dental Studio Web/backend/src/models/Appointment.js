const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name too long'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [20, 'Phone number too long'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
      default: '',
    },
    service: {
      type: String,
      required: [true, 'Service is required'],
      enum: [
        'Dental Implants (Straumann)',
        'Comprehensive Diagnosis & Treatment Planning',
        'Prosthetics & Restorations',
        'Orthopedic Dentistry',
        'Teeth Whitening',
        'Root Canal Treatment',
        'Orthodontics / Braces',
        'General Check-up & Cleaning',
        'Other',
      ],
    },
    preferredDate: {
      type: String,
      default: '',
    },
    preferredTime: {
      type: String,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message too long'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
    ipAddress: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
