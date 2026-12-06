const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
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

    dueDate: {
        type: Date,
        required: true
    },

    submissions: [
        {
            student: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },

            answer: {
                type: String,
                required: true
            },

            submittedAt: {
                type: Date,
                default: Date.now
            }
        }
    ]

}, {
    timestamps: true
});

module.exports = mongoose.model('Assignment', assignmentSchema);