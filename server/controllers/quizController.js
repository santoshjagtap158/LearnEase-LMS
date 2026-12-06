const Quiz = require('../models/Quiz');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
// INSTRUCTOR: CREATE QUIZ
const createQuiz = async (req, res) => {
    try {
        const { title, courseId, duration, questions } = req.body;

        if (!title || !courseId || !duration || !questions || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all quiz details!'
            });
        }
            console.log("Selected Course ID:", courseId);
            console.log("Logged In Instructor ID:", req.user.id);
            console.log("Logged In Role:", req.user.role);
        const course = await Course.findOne({
            _id: courseId,
            instructor: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or unauthorized!'
            });
        }

        const quiz = await Quiz.create({
            title,
            course: course._id,
            instructor: req.user.id,
            duration,
            questions
        });

        res.status(201).json({
            success: true,
            message: 'Quiz created successfully!',
            quiz
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// INSTRUCTOR: GET MY QUIZZES
const getInstructorQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find({
            instructor: req.user.id
        }).populate('course', 'title');

        res.status(200).json({
            success: true,
            quizzes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// INSTRUCTOR: DELETE QUIZ
const deleteQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findOneAndDelete({
            _id: req.params.id,
            instructor: req.user.id
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found or unauthorized!'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Quiz deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// INSTRUCTOR: UPDATE QUIZ
const updateQuiz = async (req, res) => {
    try {
        const { title, courseId, duration, questions } = req.body;

        if (
            !title ||
            !courseId ||
            !duration ||
            !Array.isArray(questions) ||
            questions.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all quiz details!'
            });
        }

        // Check whether course belongs to this instructor
        const course = await Course.findOne({
            _id: courseId,
            instructor: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or unauthorized!'
            });
        }

        // Update only instructor's own quiz
        const quiz = await Quiz.findOneAndUpdate(
            {
                _id: req.params.id,
                instructor: req.user.id
            },
            {
                title,
                course: course._id,
                duration,
                questions
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found or unauthorized!'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Quiz updated successfully!',
            quiz
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Get quizzes for student's active enrolled courses
const getStudentQuizzes = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.user.id,
            status: 'Active'
        }).select('course');

        const courseIds = enrollments.map(item => item.course);

        const quizzes = await Quiz.find({
            course: { $in: courseIds }
        })
            .populate('course', 'title')
            .select('title course duration questions.question questions.options');

        const safeQuizzes = quizzes.map(quiz => ({
            _id: quiz._id,
            title: quiz.title,
            course: quiz.course,
            duration: quiz.duration,
            totalQuestions: quiz.questions.length
        }));

        res.status(200).json({
            success: true,
            quizzes: safeQuizzes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch student quizzes',
            error: error.message
        });
    }
};
// Get single quiz for student attempt
const getQuizForAttempt = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id)
            .populate('course', 'title');

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check active enrollment
        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: quiz.course._id,
            status: 'Active'
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You are not enrolled in this course'
            });
        }

        // Hide correct answers
        const safeQuestions = quiz.questions.map((q, index) => ({
            questionNumber: index + 1,
            question: q.question,
            options: q.options
        }));

        res.status(200).json({
            success: true,
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                course: quiz.course.title,
                duration: quiz.duration,
                questions: safeQuestions
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch quiz',
            error: error.message
        });
    }
};
// STUDENT: SUBMIT QUIZ
const submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body;
        const quizId = req.params.id;

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: 'Please submit valid answers!'
            });
        }

        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found!'
            });
        }

        // Check active enrollment
        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: quiz.course,
            status: 'Active'
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You are not enrolled in this course!'
            });
        }

        // Validate answer count
        if (answers.length !== quiz.questions.length) {
            return res.status(400).json({
                success: false,
                message: 'Please answer all questions!'
            });
        }

        // Validate answer indexes
        for (let i = 0; i < answers.length; i++) {
            if (
                !Number.isInteger(answers[i]) ||
                answers[i] < 0 ||
                answers[i] >= quiz.questions[i].options.length
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid answer for question ${i + 1}`
                });
            }
        }

        // Calculate score on server
        let score = 0;

        quiz.questions.forEach((question, index) => {
            if (answers[index] === question.correctAnswer) {
                score++;
            }
        });

        // Save attempt
        quiz.attempts.push({
            student: req.user.id,
            score,
            totalQuestions: quiz.questions.length,
            submittedAt: new Date()
        });

        await quiz.save();

        res.status(200).json({
            success: true,
            message: 'Quiz submitted successfully!',
            result: {
                score,
                totalQuestions: quiz.questions.length,
                percentage: Math.round(
                    (score / quiz.questions.length) * 100
                )
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to submit quiz',
            error: error.message
        });
    }
};
module.exports = {
    createQuiz,
    getInstructorQuizzes,
    deleteQuiz,
    updateQuiz,
    getStudentQuizzes,
    getQuizForAttempt,
    submitQuiz
};