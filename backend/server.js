const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const JWT_SECRET = 'your_super_secret_jwt_key_123'; // In production, use environment variables

// Store generated OTPs in memory for simulation (mobile -> { otp, expires })
const otpStore = new Map();

// Generate a random 4-digit OTP
function generateOTP() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// ----------------------------------------------------
// AUTHENTICATION ROUTES
// ----------------------------------------------------

// Route to send OTP
app.post('/api/auth/send-otp', (req, res) => {
  const { mobile } = req.body;
  if (!mobile) return res.status(400).json({ error: 'Mobile number is required' });

  const otp = generateOTP();
  const expires = Date.now() + 5 * 60 * 1000; // 5 minutes expiration
  otpStore.set(mobile, { otp, expires });

  // SIMULATE SENDING SMS
  console.log(`\n========================================`);
  console.log(`🚀 SMS SENT TO ${mobile}`);
  console.log(`🔐 YOUR OTP IS: ${otp}`);
  console.log(`========================================\n`);

  res.json({ message: 'OTP sent successfully' });
});

// Route to verify OTP
app.post('/api/auth/verify-otp', (req, res) => {
  const { mobile, otp } = req.body;
  
  if (!mobile || !otp) return res.status(400).json({ error: 'Mobile and OTP required' });

  const record = otpStore.get(mobile);
  
  if (!record || record.otp !== otp || Date.now() > record.expires) {
    return res.status(401).json({ error: 'Invalid or expired OTP' });
  }

  // Clear OTP
  otpStore.delete(mobile);

  // Check if user exists, otherwise create them
  db.get(`SELECT * FROM users WHERE mobile = ?`, [mobile], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    
    if (row) {
      // Existing user
      const token = jwt.sign({ id: row.id, mobile: row.mobile, role: row.role || 'customer' }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ message: 'Login successful', token, user: row });
    } else {
      // New user
      db.run(`INSERT INTO users (mobile, role) VALUES (?, 'customer')`, [mobile], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        const newUserId = this.lastID;
        const token = jwt.sign({ id: newUserId, mobile, role: 'customer' }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ message: 'Registration successful', token, user: { id: newUserId, mobile, role: 'customer' } });
      });
    }
  });
});

// Middleware to verify JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// ----------------------------------------------------
// USER PROFILE ROUTES
// ----------------------------------------------------

// Get User Profile
app.get('/api/user/profile', authenticateToken, (req, res) => {
  db.get(`SELECT * FROM users WHERE id = ?`, [req.user.id], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    db.all(`SELECT * FROM addresses WHERE user_id = ?`, [req.user.id], (err, addresses) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ user, addresses });
    });
  });
});

// Update User Profile (Name, Email)
app.post('/api/user/profile', authenticateToken, (req, res) => {
  const { name, email } = req.body;
  
  db.run(`UPDATE users SET name = ?, email = ? WHERE id = ?`, [name, email, req.user.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Profile updated successfully' });
  });
});

// Upgrade Role (For Testing)
app.post('/api/user/role', authenticateToken, (req, res) => {
  const { role } = req.body; // e.g. 'admin'
  
  db.run(`UPDATE users SET role = ? WHERE id = ?`, [role, req.user.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    
    // Issue a new token with the upgraded role
    const token = jwt.sign({ id: req.user.id, mobile: req.user.mobile, role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Role updated successfully', token });
  });
});

// Add Address
app.post('/api/user/address', authenticateToken, (req, res) => {
  const { type, street, city, pincode, lat, lng } = req.body;
  
  db.run(
    `INSERT INTO addresses (user_id, type, street, city, pincode, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, type, street, city, pincode, lat || null, lng || null],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Address added successfully', addressId: this.lastID });
    }
  );
});

// Start Server
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
