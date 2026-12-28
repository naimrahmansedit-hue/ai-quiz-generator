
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

function extract(text) {
  return text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/)
    .slice(0, 5).join(' ').slice(0, 1500);
}

router.post('/notes', auth, async (req, res) => {
  const { title, text } = req.body;
  if (typeof title !== 'string' || !title.trim() || title.length > 120 ||
      typeof text !== 'string' || !text.trim() || text.length > 15000) {
    return res.status(400).json({ message: 'Enter a title and up to 15,000 characters of notes.' });
  }
  try {
    const saved = await Material.create({
      user: req.user.id, title: title.trim(), text: text.trim(),
      summary: extract(text.trim()), pages: 0
    });
    res.status(201).json({ materialId: saved._id, summary: saved.summary });
  } catch {
    res.status(500).json({ message: 'Unable to save notes.' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.sendStatus(400);
    const item = await Material.findOne({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: 'Material not found.' });
    res.json(item);
  } catch {
    res.status(500).json({ message: 'Unable to read material.' });
  }
});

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
      const summary = extract(text);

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
