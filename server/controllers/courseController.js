const mongoose = require('mongoose');

const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Lesson = require('../models/Lesson');
const Assignment = require('../models/Assignment');
const Quiz = require('../models/Quiz');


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
            message: 'Failed to create course'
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

        // 1. Total Courses
        const courses = await Course.find({
            instructor: instructorId
        }).select('_id');

        const courseIds = courses.map(course => course._id);

        // 2. Total Students (Unique Students)
        const enrollments = await Enrollment.find({
            course: { $in: courseIds }
        }).select('student');

        const uniqueStudents = new Set(
            enrollments.map(enrollment =>
                enrollment.student.toString()
            )
        );

        // 3. Total Assignments
        const totalAssignments = await Assignment.countDocuments({
            instructor: instructorId
        });

        // 4. Total Quizzes
        const totalQuizzes = await Quiz.countDocuments({
            instructor: instructorId
        });

        return res.status(200).json({
            success: true,
            stats: {
                totalCourses: courseIds.length,
                totalStudents: uniqueStudents.size,
                totalAssignments,
                totalQuizzes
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


// UPDATE COURSE
const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;

        console.log("Update Course ID:", id);
        console.log("Logged In Instructor ID:", req.user.id);
        console.log("Request Body:", req.body);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid course ID'
            });
        }

        const allowedFields = [
            'title',
            'category',
            'description',
            'level',
            'duration',
            'thumbnail'
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No course details provided for update'
            });
        }

        const requiredFields = [
            'title',
            'category',
            'description',
            'level',
            'duration'
        ];

        for (const field of requiredFields) {
            if (
                updates[field] !== undefined &&
                (typeof updates[field] !== 'string' || !updates[field].trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${field} cannot be empty`
                });
            }
        }

        const course = await Course.findOneAndUpdate(
            {
                _id: id,
                instructor: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or unauthorized'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Course updated successfully',
            course
        });

    } catch (error) {
        console.log('Update Course Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to update course'
        });
    }
};


// DELETE COURSE
const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid course ID'
            });
        }

        const course = await Course.findOne({
            _id: id,
            instructor: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or unauthorized'
            });
        }

        // Protect enrolled students and existing lessons.
        const enrollmentExists = await Enrollment.exists({
            course: id
        });

        const lessonExists = await Lesson.exists({
            course: id
        });

        if (enrollmentExists || lessonExists) {
            return res.status(409).json({
                success: false,
                message: 'This course has enrollments or lessons. Remove or safely handle related records before deleting it.'
            });
        }

        await Course.deleteOne({ _id: id });

        return res.status(200).json({
            success: true,
            message: 'Course deleted successfully'
        });

    } catch (error) {
        console.log('Delete Course Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to delete course'
        });
    }
};


// EXPORT ALL CONTROLLERS
module.exports = {
    createCourse,
    getInstructorCourses,
    getAllCourses,
    getInstructorStats,
    updateCourse,
    deleteCourse
};