
const express = require('express');
const auth = require('../middleware/auth');
const Result = require('../models/Result');
const Quiz = require('../models/Quiz');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const results = await Result.find({
      user: req.user.id
    }).select('-review').sort({ createdAt: -1 });

    const totalQuizzes = await Quiz.countDocuments({
      user: req.user.id
    });

    const totalAttempts = results.length;

    const averageScore = totalAttempts
      ? Math.round(
          results.reduce((sum, r) => sum + r.score, 0)
          / totalAttempts
        )
      : 0;

    const weakTopics = [...new Set(
      results.flatMap(r => r.weakTopics || [])
    )];

    const recommendations = weakTopics.map(
      topic => `Revise and practice ${topic}`
    );

    res.json({
      totalQuizzes,
      totalAttempts,
      averageScore,
      weakTopics,
      recommendations,
      history: results
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve progress'
    });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    if (!require('mongoose').isValidObjectId(req.params.id)) return res.sendStatus(400);
    const result = await Result.findOne({ _id: req.params.id, user: req.user.id });
    if (!result) return res.status(404).json({ message: 'Attempt not found.' });
    res.json(result);
  } catch {
    res.status(500).json({ message: 'Unable to read this attempt.' });
  }
});

module.exports = router;
