
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// CREATE COURSE
const createCourse = async (req, res) => {
    try {
        const {
            title,
            category,
            description,
            level,
            duration,
            thumbnail
        } = req.body;

        if (!title || !category || !description || !level || !duration) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields'
            });
        }

        const course = await Course.create({
            title,
            category,
            description,
            level,
            duration,
            thumbnail: thumbnail || '',
            instructor: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Course created successfully!',
            course
        });

    } catch (error) {
        console.log('Create Course Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to create course',
            error: error.message
        });
    }
};


// GET ALL COURSES FOR STUDENTS
const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: courses.length,
            courses
        });

    } catch (error) {
        console.log('Fetch All Courses Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch courses'
        });
    }
};


// GET INSTRUCTOR COURSES
const getInstructorCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            instructor: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: courses.length,
            courses
        });

    } catch (error) {
        console.log('Fetch Instructor Courses Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch courses'
        });
    }
};


// GET INSTRUCTOR DASHBOARD STATISTICS
const getInstructorStats = async (req, res) => {
    try {
        const instructorId = req.user.id;

        // Find instructor's courses
        const courses = await Course.find({
            instructor: instructorId
        }).select('_id');

        const courseIds = courses.map(course => course._id);

        // Count total courses
        const totalCourses = courseIds.length;

        // Fetch enrollments for instructor's courses
        const enrollments = await Enrollment.find({
            course: { $in: courseIds }
        }).select('student');

        // Count unique students
        const uniqueStudents = new Set(
            enrollments.map(enrollment =>
                enrollment.student.toString()
            )
        );

        const totalStudents = uniqueStudents.size;

        return res.status(200).json({
            success: true,
            stats: {
                totalCourses,
                totalStudents
            }
        });

    } catch (error) {
        console.log('Instructor Stats Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch instructor statistics'
        });
    }
};


// EXPORT ALL CONTROLLERS
module.exports = {
    createCourse,
    getInstructorCourses,
    getAllCourses,
    getInstructorStats
};
