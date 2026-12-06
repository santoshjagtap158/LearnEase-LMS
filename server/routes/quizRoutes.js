const express = require('express');
const router = express.Router();

const {
    createQuiz,
    getInstructorQuizzes,
    deleteQuiz,
    updateQuiz,
    getStudentQuizzes,
    getQuizForAttempt,
    submitQuiz
} = require('../controllers/quizController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Instructor routes
router.post('/', protect, authorizeRoles('instructor'), createQuiz);
router.get('/instructor', protect, authorizeRoles('instructor'), getInstructorQuizzes);
router.delete('/:id', protect, authorizeRoles('instructor'), deleteQuiz);
router.put('/:id', protect, authorizeRoles('instructor'), updateQuiz);

// Student routes
router.get('/student', protect, authorizeRoles('student'), getStudentQuizzes);
router.get('/student/:id', protect, authorizeRoles('student'), getQuizForAttempt);

router.post(
    '/student/:id/submit',
    protect,
    authorizeRoles('student'),
    submitQuiz
);

module.exports = router;