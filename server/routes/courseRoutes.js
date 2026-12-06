const express = require('express');
const router = express.Router();

const {
    createCourse,
    getInstructorCourses,
    getAllCourses,
    getInstructorStats,
    updateCourse,
    deleteCourse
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

// INSTRUCTOR: UPDATE OWN COURSE
router.put(
    '/:id',
    protect,
    authorizeRoles('instructor'),
    updateCourse
);

// INSTRUCTOR: DELETE OWN COURSE
router.delete(
    '/:id',
    protect,
    authorizeRoles('instructor'),
    deleteCourse
);

module.exports = router;
