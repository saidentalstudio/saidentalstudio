const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { sendAdminNotification, sendPatientConfirmation } = require('../services/emailService');

// Allowed services (must match model enum)
const VALID_SERVICES = [
  'Dental Implants (Straumann)',
  'Comprehensive Diagnosis & Treatment Planning',
  'Prosthetics & Restorations',
  'Orthopedic Dentistry',
  'Teeth Whitening',
  'Root Canal Treatment',
  'Orthodontics / Braces',
  'General Check-up & Cleaning',
  'Other',
];

// POST /api/appointments — create new booking
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, service, preferredDate, preferredTime, message } = req.body;

    // ── Validation ────────────────────────────────────────────────────────────
    const errors = {};

    if (!name || name.trim().length < 2) {
      errors.name = 'Please provide a valid name';
    }
    if (!phone || phone.trim().length < 7) {
      errors.phone = 'Please provide a valid phone number';
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = 'Invalid email format';
    }
    if (!service || !VALID_SERVICES.includes(service)) {
      errors.service = 'Please select a valid service';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // ── Save to MongoDB ───────────────────────────────────────────────────────
    const appointment = new Appointment({
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.trim().toLowerCase() : '',
      service,
      preferredDate: preferredDate || '',
      preferredTime: preferredTime || '',
      message: message ? message.trim() : '',
      ipAddress: req.ip || '',
    });

    await appointment.save();

    // ── Send emails (non-blocking — don't fail the request if email errors) ──
    Promise.all([
      sendAdminNotification(appointment).catch((err) =>
        console.error('Admin email failed:', err.message)
      ),
      sendPatientConfirmation(appointment).catch((err) =>
        console.error('Patient email failed:', err.message)
      ),
    ]);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully. We will contact you shortly.',
      appointmentId: appointment._id,
    });
  } catch (err) {
    console.error('Appointment creation error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again or contact us on WhatsApp.',
    });
  }
});

// GET /api/appointments — list all (admin use, could add auth later)
router.get('/', async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
