
const express = require('express');
const auth = require('../middleware/auth');
const Result = require('../models/Result');
const Quiz = require('../models/Quiz');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const results = await Result.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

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

module.exports = router;
