const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },

    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    duration: {
        type: Number,
        required: true
    },

    questions: [
        {
            question: {
                type: String,
                required: true
            },

            options: {
                type: [String],
                required: true
            },

            correctAnswer: {
                type: Number,
                required: true
            }
        }
    ],

   attempts: [
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        score: {
            type: Number,
            default: 0
        },

        totalQuestions: {
            type: Number,
            required: true
        },

        submittedAt: {
            type: Date,
            default: Date.now
        }
    }
]

}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);