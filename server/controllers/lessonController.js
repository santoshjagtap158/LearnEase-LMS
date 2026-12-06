const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const LessonProgress = require('../models/LessonProgress');

// Instructor: Create Lesson
const createLesson = async (req, res) => {
    try {
        const {
            course,
            title,
            description,
            content,
            videoUrl,
            materialsUrl,
            order
        } = req.body;

        if (!course || !title) {
            return res.status(400).json({
                success: false,
                message: 'Course and lesson title are required'
            });
        }

        const courseData = await Course.findOne({
            _id: course,
            instructor: req.user.id
        });

        if (!courseData) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or access denied'
            });
        }

        const lesson = await Lesson.create({
            course,
            instructor: req.user.id,
            title,
            description,
            content,
            videoUrl,
            materialsUrl,
            order
        });

        res.status(201).json({
            success: true,
            message: 'Lesson created successfully',
            lesson
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Instructor: Get Own Lessons
const getInstructorLessons = async (req, res) => {
    try {
        const lessons = await Lesson.find({
            instructor: req.user.id
        })
            .populate('course', 'title')
            .sort({ order: 1, createdAt: 1 });

        res.status(200).json({
            success: true,
            lessons
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Student: Get Lessons with Progress
const getStudentLessons = async (req, res) => {
    try {
        const { courseId } = req.params;

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: courseId,
            status: 'Active'
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You are not enrolled in this course'
            });
        }

        const lessons = await Lesson.find({
            course: courseId
        }).sort({ order: 1, createdAt: 1 });

        const progressRecords = await LessonProgress.find({
            student: req.user.id,
            course: courseId
        });

        const progressMap = new Map(
            progressRecords.map(item => [
                item.lesson.toString(),
                item.completed
            ])
        );

        const lessonsWithProgress = lessons.map(lesson => ({
            ...lesson.toObject(),
            completed: progressMap.get(lesson._id.toString()) || false
        }));

        res.status(200).json({
            success: true,
            lessons: lessonsWithProgress
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Student: Mark Lesson Complete
const markLessonComplete = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson not found'
            });
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: lesson.course,
            status: 'Active'
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You are not enrolled in this course'
            });
        }

        const progress = await LessonProgress.findOneAndUpdate(
            {
                student: req.user.id,
                lesson: lessonId
            },
            {
                $set: {
                    course: lesson.course,
                    completed: true,
                    completedAt: new Date()
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: 'Lesson marked as completed',
            progress
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Instructor: Update Lesson
const updateLesson = async (req, res) => {
    try {
        const {
            title,
            description,
            content,
            videoUrl,
            materialsUrl
        } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Lesson title is required'
            });
        }

        const lesson = await Lesson.findOneAndUpdate(
            {
                _id: req.params.id,
                instructor: req.user.id
            },
            {
                title,
                description,
                content,
                videoUrl,
                materialsUrl
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson not found or access denied'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lesson updated successfully',
            lesson
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Instructor: Delete Lesson
const deleteLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findOneAndDelete({
            _id: req.params.id,
            instructor: req.user.id
        });

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson not found or access denied'
            });
        }

        await LessonProgress.deleteMany({
            lesson: lesson._id
        });

        res.status(200).json({
            success: true,
            message: 'Lesson deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createLesson,
    getInstructorLessons,
    getStudentLessons,
    markLessonComplete,
    updateLesson,
    deleteLesson
};