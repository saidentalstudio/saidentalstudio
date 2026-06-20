const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () =>
  nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // Gmail App Password
    },
  });

// ─── Admin Notification Email ────────────────────────────────────────────────
const sendAdminNotification = async (appointment) => {
  const transporter = createTransporter();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <style>
    body { font-family: 'Georgia', serif; background: #fdfbf6; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: #fffdf5; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(42,32,23,0.1); }
    .header { background: #2a2017; padding: 32px 36px; }
    .header h1 { color: #c9a648; font-size: 1.4rem; margin: 0; letter-spacing: 0.05em; }
    .header p { color: #fffdf8; margin: 8px 0 0; font-size: 0.85rem; }
    .body { padding: 32px 36px; }
    .label { color: #8a7a60; font-size: 0.7rem; letter-spacing: 0.12em; font-weight: 600; margin-bottom: 4px; }
    .value { color: #2a2017; font-size: 1rem; margin-bottom: 20px; font-family: Arial, sans-serif; }
    .badge { display: inline-block; background: #f3e6c8; color: #c9a648; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .footer { background: #f3e6c8; padding: 20px 36px; text-align: center; }
    .footer p { color: #8a7a60; font-size: 0.8rem; margin: 0; }
    hr { border: none; border-top: 1px solid #e8d9bc; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📋 New Appointment Booking</h1>
      <p>Sai Dental Studio — ${new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })}</p>
    </div>
    <div class="body">
      <div class="label">PATIENT NAME</div>
      <div class="value">${appointment.name}</div>

      <div class="label">PHONE NUMBER</div>
      <div class="value"><a href="tel:${appointment.phone}" style="color:#c9a648">${appointment.phone}</a></div>

      <div class="label">EMAIL</div>
      <div class="value">${appointment.email || '—'}</div>

      <hr/>

      <div class="label">SERVICE REQUESTED</div>
      <div class="value"><span class="badge">${appointment.service}</span></div>

      <div class="label">PREFERRED DATE</div>
      <div class="value">${appointment.preferredDate || 'Not specified'}</div>

      <div class="label">PREFERRED TIME</div>
      <div class="value">${appointment.preferredTime || 'Not specified'}</div>

      <hr/>

      <div class="label">MESSAGE</div>
      <div class="value">${appointment.message || 'No additional message'}</div>
    </div>
    <div class="footer">
      <p>Sai Dental Studio · Patrapada, Bhubaneswar, Odisha · +91 94378 99999</p>
    </div>
  </div>
</body>
</html>
  `;

  await transporter.sendMail({
    from: `"Sai Dental Studio" <${process.env.EMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New Booking: ${appointment.name} — ${appointment.service}`,
    html,
  });
};

// ─── Patient Confirmation Email ──────────────────────────────────────────────
const sendPatientConfirmation = async (appointment) => {
  if (!appointment.email) return; // skip if no email provided

  const transporter = createTransporter();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <style>
    body { font-family: 'Georgia', serif; background: #fdfbf6; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: #fffdf5; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(42,32,23,0.1); }
    .header { background: #2a2017; padding: 40px 36px; text-align: center; }
    .header h1 { color: #c9a648; font-size: 1.6rem; margin: 0 0 8px; }
    .header p { color: #fffdf8cc; margin: 0; font-size: 0.9rem; }
    .body { padding: 36px; }
    .greeting { font-size: 1.1rem; color: #2a2017; margin-bottom: 16px; }
    .detail-box { background: #f3e6c8; border-radius: 10px; padding: 20px 24px; margin: 24px 0; }
    .detail-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e8d9bc; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #8a7a60; font-size: 0.8rem; font-family: Arial, sans-serif; }
    .detail-value { color: #2a2017; font-size: 0.9rem; font-weight: 600; font-family: Arial, sans-serif; }
    .note { color: #7a6a55; font-size: 0.85rem; line-height: 1.6; margin-top: 20px; }
    .cta { text-align: center; margin: 28px 0; }
    .cta a { background: #c9a648; color: #fff; padding: 12px 28px; border-radius: 30px; text-decoration: none; font-size: 0.9rem; font-family: Arial, sans-serif; }
    .footer { background: #f3e6c8; padding: 20px 36px; text-align: center; }
    .footer p { color: #8a7a60; font-size: 0.8rem; margin: 4px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Booking Confirmed ✓</h1>
      <p>Sai Dental Studio, Patrapada, Bhubaneswar</p>
    </div>
    <div class="body">
      <p class="greeting">Dear ${appointment.name},</p>
      <p class="note">Thank you for choosing Sai Dental Studio. We have received your appointment request and our team will contact you shortly to confirm the exact time.</p>

      <div class="detail-box">
        <div class="detail-row">
          <span class="detail-label">Service</span>
          <span class="detail-value">${appointment.service}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Preferred Date</span>
          <span class="detail-value">${appointment.preferredDate || 'To be confirmed'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Preferred Time</span>
          <span class="detail-value">${appointment.preferredTime || 'To be confirmed'}</span>
        </div>
      </div>

      <p class="note">
        📍 <strong>Location:</strong> Patrapada, Bhubaneswar, Odisha<br/>
        📞 <strong>Phone:</strong> +91 94378 99999<br/>
        ✉️ <strong>Email:</strong> saidentalstudio@gmail.com
      </p>

      <div class="cta">
        <a href="https://wa.me/919437899999?text=Hello%2C%20I%20have%20a%20booking%20confirmation%20for%20${encodeURIComponent(appointment.name)}">
          Chat on WhatsApp
        </a>
      </div>

      <p class="note" style="font-size:0.8rem; color:#aaa; text-align:center;">
        If you need to reschedule or cancel, please call us at +91 94378 99999.
      </p>
    </div>
    <div class="footer">
      <p>Sai Dental Studio · Patrapada, Bhubaneswar, Odisha</p>
      <p>+91 94378 99999 · saidentalstudio@gmail.com</p>
    </div>
  </div>
</body>
</html>
  `;

  await transporter.sendMail({
    from: `"Sai Dental Studio" <${process.env.EMAIL_USER}>`,
    to: appointment.email,
    subject: `Your appointment request at Sai Dental Studio`,
    html,
  });
};

module.exports = { sendAdminNotification, sendPatientConfirmation };
