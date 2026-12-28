
const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');

const router = express.Router();

// Create a quiz manually
router.post('/create', auth, async (req, res) => {
  try {
    const { title, summary, questions } = req.body;

    if (typeof title !== 'string' || !title.trim() ||
        !Array.isArray(questions) || !questions.length) {
      return res.status(400).json({
        message: 'Title and questions are required'
      });
    }

    for (const q of questions) {
      if (!q || typeof q.question !== 'string' ||
          !q.question.trim() ||
          !Array.isArray(q.options) ||
          q.options.length < 2 ||
          !q.options.every(o =>
            typeof o === 'string' && o.trim()) ||
          !Number.isInteger(q.correctAnswer) ||
          q.correctAnswer < 0 ||
          q.correctAnswer >= q.options.length) {
        return res.status(400).json({
          message: 'Invalid question format'
        });
      }
    }

    const quiz = await Quiz.create({
      user: req.user.id,
      title,
      summary,
      questions
    });

    res.status(201).json({
      message: 'Quiz created successfully',
      quizId: quiz._id
    });
  } catch (error) {
    res.status(500).json({
      message: 'Quiz creation failed'
    });
  }
});

// AI generation planned for Week 7-8
router.post('/generate', auth, (req, res) => {
  res.status(501).json({
    message: 'AI generation is not implemented yet'
  });
});

// Get all quizzes belonging to the user
router.get('/', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({
      user: req.user.id
    }).select('-questions.correctAnswer');

    res.json(quizzes);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve quizzes'
    });
  }
});

// Get a single quiz
router.get('/:id', auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid quiz ID'
      });
    }

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      user: req.user.id
    }).select('-questions.correctAnswer');

    if (!quiz) {
      return res.status(404).json({
        message: 'Quiz not found'
      });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// Submit answers and calculate score
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const { answers } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid quiz ID'
      });
    }

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!quiz) {
      return res.status(404).json({
        message: 'Quiz not found'
      });
    }

    if (!quiz.questions.length ||
        !Array.isArray(answers) ||
        answers.length !== quiz.questions.length ||
        !answers.every((a, i) =>
          Number.isInteger(a) &&
          a >= 0 &&
          a < quiz.questions[i].options.length)) {
      return res.status(400).json({
        message: 'Invalid answers'
      });
    }

    let correctAnswers = 0;
    const weakTopics = new Set();

    quiz.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        correctAnswers++;
      } else if (q.topic) {
        weakTopics.add(q.topic);
      }
    });

    const totalQuestions = quiz.questions.length;
    const score = Math.round(
      (correctAnswers / totalQuestions) * 100
    );

    const result = await Result.create({
      user: req.user.id,
      quiz: quiz._id,
      score,
      totalQuestions,
      correctAnswers,
      review: quiz.questions.map((q, i) => ({
        question: q.question,
        selected: q.options[answers[i]],
        correct: q.options[q.correctAnswer],
        isCorrect: answers[i] === q.correctAnswer
      })),
      weakTopics: [...weakTopics]
    });

    res.status(201).json({
      message: 'Quiz submitted successfully',
      result
    });
  } catch (error) {
    res.status(500).json({
      message: 'Quiz submission failed'
    });
  }
});

module.exports = router;
