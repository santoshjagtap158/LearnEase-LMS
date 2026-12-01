const express = require('express');
const router = express.Router();

const {
    createCourse,
    getInstructorCourses,
    getAllCourses,
    getInstructorStats
} = require('../controllers/courseController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// STUDENT: GET ALL COURSES
router.get('/', getAllCourses);

// INSTRUCTOR: DASHBOARD STATISTICS
router.get(
    '/dashboard-stats',
    protect,
    authorizeRoles('instructor'),
    getInstructorStats
);

// INSTRUCTOR: CREATE COURSE
router.post(
    '/',
    protect,
    authorizeRoles('instructor'),
    createCourse
);

// INSTRUCTOR: GET OWN COURSES
router.get(
    '/my-courses',
    protect,
    authorizeRoles('instructor'),
    getInstructorCourses
);

module.exports = router;