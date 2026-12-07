
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const auth = require('../middleware/auth');

const router = express.Router();

const materialSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: { type: String, required: true },
  text: { type: String, required: true },
  summary: String,
  pages: Number
}, { timestamps: true });

const Material = mongoose.models.Material ||
  mongoose.model('Material', materialSchema);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  }
});

router.post('/', auth, (req, res) => {
  upload.single('pdf')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        message: err.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: 'PDF file is required'
      });
    }

    if (req.file.buffer.subarray(0, 5)
        .toString() !== '%PDF-') {
      return res.status(400).json({
        message: 'Invalid PDF file'
      });
    }

    let data;

    try {
      data = await pdfParse(req.file.buffer);
    } catch (error) {
      return res.status(422).json({
        message: 'Unable to read PDF'
      });
    }

    const text = data.text.trim();

    if (!text) {
      return res.status(422).json({
        message: 'No readable text found'
      });
    }

    try {
      const summary = text
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?])\s+/)
        .slice(0, 5)
        .join(' ')
        .slice(0, 1500);

      const material = await Material.create({
        user: req.user.id,
        title: req.file.originalname,
        text,
        summary,
        pages: data.numpages
      });

      res.status(201).json({
        message: 'PDF uploaded successfully',
        materialId: material._id,
        title: material.title,
        pages: material.pages,
        summary: material.summary
      });
    } catch (error) {
      res.status(500).json({
        message: 'Failed to save study material'
      });
    }
  });
});

router.get('/', auth, async (req, res) => {
  try {
    const materials = await Material.find({
      user: req.user.id
    }).select('-text').sort({ createdAt: -1 });

    res.json(materials);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve materials'
    });
  }
});

module.exports = router;
