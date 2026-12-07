
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String, required: true,
    unique: true, lowercase: true, trim: true
  },
  password: { type: String, required: true },
  role: { type: String, default: 'student' }
}, { timestamps: true });

const User = mongoose.models.User ||
  mongoose.model('User', userSchema);

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || !name.trim() ||
        typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== 'string' ||
        password.length < 8 ||
        Buffer.byteLength(password) > 72) {
      return res.status(400).json({
        message: 'Valid name, email and password required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name, email: normalizedEmail,
      password: hashedPassword
    });

    res.status(201).json({
      message: 'Registration successful',
      userId: user._id
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' ||
        typeof password !== 'string') {
      return res.status(400).json({
        message: 'Email and password required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ message: 'Login successful', token });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/profile', async (req, res) => {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(
      header.slice(7), process.env.JWT_SECRET
    );
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token'
    });
  }

  try {
    const user = await User.findById(decoded.id)
      .select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});


// Update student profile
router.put('/profile', require('../middleware/auth'),
  async (req, res) => {
    try {
      const { name } = req.body;

      if (typeof name !== 'string' ||
          !name.trim() || name.length > 100) {
        return res.status(400).json({
          message: 'Valid name is required'
        });
      }

      const user = await User.findByIdAndUpdate(
        req.user.id,
        { name: name.trim() },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({
          message: 'User not found'
        });
      }

      res.json({
        message: 'Profile updated successfully',
        user
      });

    } catch (error) {
      res.status(500).json({
        message: 'Profile update failed'
      });
    }
});

// Logout - client must remove stored JWT
router.post('/logout', require('../middleware/auth'),
  (req, res) => {
    res.json({
      message: 'Logout successful',
      action: 'Remove the stored token'
    });
});

module.exports = router;


