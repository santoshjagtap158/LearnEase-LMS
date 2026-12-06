
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './Quizzes.css';
import './InstructorDashboard.css';

function Quizzes() {
    const token = localStorage.getItem('token');

    const [quizzes, setQuizzes] = useState([]);
    const [courses, setCourses] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState('');
    const [error, setError] = useState('');
    const [editingQuizId, setEditingQuizId] = useState('');

    const [form, setForm] = useState({
        title: '',
        course: '',
        duration: ''
    });

    const [questions, setQuestions] = useState([
        {
            question: '',
            options: ['', '', '', ''],
            correctAnswer: ''
        }
    ]);

    // FETCH COURSES AND QUIZZES
    useEffect(() => {
        const fetchData = async () => {
            try {
                const courseResponse = await fetch(
                    'http://localhost:5000/api/courses/my-courses',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const courseData = await courseResponse.json();

                if (!courseResponse.ok) {
                    throw new Error(
                        courseData.message || 'Failed to load courses'
                    );
                }

                setCourses(courseData.courses || []);

                const quizResponse = await fetch(
                    'http://localhost:5000/api/quizzes/instructor',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const quizData = await quizResponse.json();

                if (!quizResponse.ok) {
                    throw new Error(
                        quizData.message || 'Failed to load quizzes'
                    );
                }

                setQuizzes(quizData.quizzes || []);

            } catch (err) {
                console.error('Quiz Fetch Error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    // FORM CHANGE
    const handleFormChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // QUESTION CHANGE
    const handleQuestionChange = (index, value) => {
        const updated = [...questions];
        updated[index].question = value;
        setQuestions(updated);
    };

    // OPTION CHANGE
    const handleOptionChange = (qIndex, optionIndex, value) => {
        const updated = [...questions];
        updated[qIndex].options[optionIndex] = value;
        setQuestions(updated);
    };

    // CORRECT ANSWER CHANGE
    const handleAnswerChange = (index, value) => {
        const updated = [...questions];
        updated[index].correctAnswer = value;
        setQuestions(updated);
    };

    // ADD QUESTION
    const addQuestion = () => {
        setQuestions([
            ...questions,
            {
                question: '',
                options: ['', '', '', ''],
                correctAnswer: ''
            }
        ]);
    };

    // EDIT QUIZ
    const handleEditQuiz = (quiz) => {
        setEditingQuizId(quiz._id);

        setForm({
            title: quiz.title,
            course: quiz.course?._id || '',
            duration: quiz.duration
        });

        setQuestions(
            quiz.questions.map((q) => ({
                question: q.question,
                options: [...q.options],
                correctAnswer: String(q.correctAnswer)
            }))
        );

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // CREATE / UPDATE QUIZ
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');

        const invalidQuestion = questions.some(item =>
            !item.question.trim() ||
            item.options.some(option => !option.trim()) ||
            item.correctAnswer === ''
        );

        if (invalidQuestion) {
            alert('Please complete all questions and options.');
            return;
        }

        try {
            setSaving(true);

            const quizData = {
                title: form.title.trim(),
                courseId: form.course,
                duration: Number(form.duration),

                questions: questions.map(item => ({
                    question: item.question.trim(),
                    options: item.options.map(option => option.trim()),
                    correctAnswer: Number(item.correctAnswer)
                }))
            };

            const response = await fetch(
                editingQuizId
                    ? `http://localhost:5000/api/quizzes/${editingQuizId}`
                    : 'http://localhost:5000/api/quizzes',
                {
                    method: editingQuizId ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(quizData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Quiz save failed'
                );
            }

            alert(
                editingQuizId
                    ? 'Quiz updated successfully!'
                    : 'Quiz created successfully!'
            );

            // RESET FORM
            setForm({
                title: '',
                course: '',
                duration: ''
            });

            setEditingQuizId('');

            setQuestions([
                {
                    question: '',
                    options: ['', '', '', ''],
                    correctAnswer: ''
                }
            ]);

            // REFRESH QUIZ LIST
            const quizResponse = await fetch(
                'http://localhost:5000/api/quizzes/instructor',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedData = await quizResponse.json();

            if (!quizResponse.ok) {
                throw new Error(
                    updatedData.message || 'Quiz list refresh failed'
                );
            }

            setQuizzes(updatedData.quizzes || []);

        } catch (err) {
            console.error('Save Quiz Error:', err);
            setError(err.message);
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // DELETE QUIZ
    const handleDeleteQuiz = async (quizId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this quiz?'
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(quizId);
            setError('');

            const response = await fetch(
                `http://localhost:5000/api/quizzes/${quizId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to delete quiz'
                );
            }

            setQuizzes(prev =>
                prev.filter(quiz => quiz._id !== quizId)
            );

            alert('Quiz deleted successfully!');

        } catch (err) {
            console.error('Delete Quiz Error:', err);
            setError(err.message);
            alert(err.message);
        } finally {
            setDeletingId('');
        }
    };

    return (
        <div className="instructor-dashboard">

            <aside className="instructor-sidebar">
                <h2>LearnEase</h2>

                <nav>
                    <Link to="/instructor">🏠 Dashboard</Link>
                    <Link to="/instructor/my-courses">📚 My Courses</Link>
                    <Link to="/instructor/create-course">➕ Create Course</Link>
                    <Link to="/instructor/lessons">📖 Lessons & Materials</Link>
                    <Link to="/instructor/assignments">📝 Assignments</Link>
                    <Link className="active" to="/instructor/quizzes">
                        📊 Quizzes
                    </Link>
                    <Link to="/instructor/students">
                        👨‍🎓 Enrolled Students
                    </Link>
                </nav>
            </aside>

            <main className="instructor-main">

                <div className="quizzes-page">

                    <div className="quizzes-header">
                        <h1>Quizzes</h1>
                        <p>
                            Create and manage MCQ quizzes for your students.
                        </p>
                    </div>

                    {error && (
                        <p style={{
                            color: 'red',
                            marginBottom: '15px'
                        }}>
                            {error}
                        </p>
                    )}

                    {/* QUIZ FORM */}
                    <div className="quiz-form-card">

                        <h2>
                            {editingQuizId
                                ? '✏️ Edit Quiz'
                                : '➕ Create New Quiz'}
                        </h2>

                        <p>
                            Add quiz details and multiple-choice questions.
                        </p>

                        <form onSubmit={handleSubmit}>

                            <div className="quiz-form-grid">

                                <div className="quiz-field">
                                    <label>Quiz Title</label>

                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="Enter quiz title"
                                        value={form.title}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </div>

                                <div className="quiz-field">
                                    <label>Select Course</label>

                                    <select
                                        name="course"
                                        value={form.course}
                                        onChange={handleFormChange}
                                        required
                                    >
                                        <option value="">
                                            Choose Course
                                        </option>

                                        {courses.map(course => (
                                            <option
                                                value={course._id}
                                                key={course._id}
                                            >
                                                {course.title}
                                            </option>
                                        ))}
                                    </select>

                                    {courses.length === 0 && (
                                        <small>
                                            No courses available.
                                            Create a course first.
                                        </small>
                                    )}
                                </div>

                                <div className="quiz-field">
                                    <label>Duration (Minutes)</label>

                                    <input
                                        type="number"
                                        name="duration"
                                        min="1"
                                        placeholder="Enter duration"
                                        value={form.duration}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </div>

                            </div>

                            <div className="quiz-questions-heading">
                                <h3>Quiz Questions</h3>
                                <span>
                                    {questions.length} Questions
                                </span>
                            </div>

                            {questions.map((item, qIndex) => (

                                <div
                                    className="question-card"
                                    key={qIndex}
                                >

                                    <h4>
                                        Question {qIndex + 1}
                                    </h4>

                                    <div className="quiz-field">
                                        <label>Question</label>

                                        <input
                                            type="text"
                                            placeholder="Enter your question"
                                            value={item.question}
                                            onChange={(e) =>
                                                handleQuestionChange(
                                                    qIndex,
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="quiz-options-grid">

                                        {item.options.map(
                                            (option, optionIndex) => (

                                                <div
                                                    className="quiz-field"
                                                    key={optionIndex}
                                                >
                                                    <label>
                                                        Option {optionIndex + 1}
                                                    </label>

                                                    <input
                                                        type="text"
                                                        placeholder={`Enter option ${optionIndex + 1}`}
                                                        value={option}
                                                        onChange={(e) =>
                                                            handleOptionChange(
                                                                qIndex,
                                                                optionIndex,
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>

                                            )
                                        )}

                                    </div>

                                    <div className="quiz-field">
                                        <label>Correct Answer</label>

                                        <select
                                            value={item.correctAnswer}
                                            onChange={(e) =>
                                                handleAnswerChange(
                                                    qIndex,
                                                    e.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">
                                                Select Correct Option
                                            </option>

                                            {item.options.map(
                                                (option, index) => (

                                                    <option
                                                        value={index}
                                                        key={index}
                                                        disabled={!option.trim()}
                                                    >
                                                        Option {index + 1}
                                                    </option>

                                                )
                                            )}

                                        </select>
                                    </div>

                                </div>

                            ))}

                            <button
                                type="button"
                                className="add-question-btn"
                                onClick={addQuestion}
                            >
                                + Add Another Question
                            </button>

                            <button
                                type="submit"
                                className="create-quiz-btn"
                                disabled={saving || courses.length === 0}
                            >
                                {saving
                                    ? (
                                        editingQuizId
                                            ? 'Updating Quiz...'
                                            : 'Creating Quiz...'
                                    )
                                    : (
                                        editingQuizId
                                            ? 'Update Quiz'
                                            : 'Create Quiz'
                                    )}
                            </button>

                        </form>

                    </div>

                    {/* QUIZ LIST */}
                    <div className="quiz-list-card">

                        <div className="quiz-list-heading">

                            <div>
                                <h2>All Quizzes</h2>
                                <p>Manage your existing quizzes.</p>
                            </div>

                            <span>
                                {quizzes.length} Quizzes
                            </span>

                        </div>

                        <div className="quiz-list">

                            {loading ? (

                                <p>Loading quizzes...</p>

                            ) : quizzes.length === 0 ? (

                                <p className="no-quizzes">
                                    No quizzes created yet.
                                </p>

                            ) : (

                                quizzes.map(quiz => (

                                    <div
                                        className="quiz-item"
                                        key={quiz._id}
                                    >

                                        <div className="quiz-item-icon">
                                            📝
                                        </div>

                                        <div className="quiz-item-info">
                                            <h3>{quiz.title}</h3>
                                            <p>
                                                {quiz.course?.title || 'Course'}
                                            </p>
                                        </div>

                                        <span>
                                            {quiz.questions.length} Questions
                                        </span>

                                        <span>
                                            {quiz.duration} Min
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => handleEditQuiz(quiz)}
                                            style={{
                                                background: '#6c63ff',
                                                color: 'white',
                                                border: 'none',
                                                padding: '8px 14px',
                                                borderRadius: '6px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDeleteQuiz(quiz._id)
                                            }
                                            disabled={
                                                deletingId === quiz._id
                                            }
                                            style={{
                                                background: '#fee2e2',
                                                color: '#dc2626',
                                                border: 'none',
                                                padding: '9px 15px',
                                                borderRadius: '7px',
                                                cursor:
                                                    deletingId === quiz._id
                                                        ? 'not-allowed'
                                                        : 'pointer',
                                                fontWeight: '600'
                                            }}
                                        >
                                            {deletingId === quiz._id
                                                ? 'Deleting...'
                                                : '🗑️ Delete'}
                                        </button>

                                    </div>

                                ))

                            )}

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default Quizzes;
