import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './Quizzes.css';

function Quizzes() {
    const [showProfile, setShowProfile] = useState(false);

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [activeQuiz, setActiveQuiz] = useState(null);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);

    const [submitting, setSubmitting] = useState(false);

    // Fetch student quizzes
    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'http://localhost:5000/api/quizzes/student',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to load quizzes');
                }

                setQuizzes(data.quizzes || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchQuizzes();
    }, []);

    // Start quiz and fetch questions
    const startQuiz = async (quiz) => {
        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                `http://localhost:5000/api/quizzes/student/${quiz._id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to start quiz');
            }

            setActiveQuiz(data.quiz);
            setAnswers({});
            setResult(null);

        } catch (err) {
            alert(err.message);
        }
    };

    // Select an answer
    const selectAnswer = (questionIndex, optionIndex) => {
        setAnswers(prev => ({
            ...prev,
            [questionIndex]: optionIndex
        }));
    };

    // Submit quiz to backend
    const submitQuiz = async () => {
        try {
            setSubmitting(true);

            const token = localStorage.getItem('token');

            const submittedAnswers = activeQuiz.questions.map(
                (_, index) => answers[index]
            );

            const response = await fetch(
                `http://localhost:5000/api/quizzes/student/${activeQuiz._id}/submit`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        answers: submittedAnswers
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Quiz submission failed');
            }

            setResult(data.result);

        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const allAnswered =
        activeQuiz &&
        activeQuiz.questions &&
        activeQuiz.questions.every((_, index) =>
            answers[index] !== undefined
        );

    return (
        <div className="dashboard">

            <aside className="sidebar">
                <h2 className="logo">LearnEase</h2>
                <p className="menu-title">MENU</p>

                <nav>
                    <Link to="/student">Dashboard</Link>
                    <Link to="/student/browse-courses">Browse Courses</Link>
                    <Link to="/student/my-courses">My Courses</Link>
                    <Link to="/student/assignments">Assignments</Link>
                    <Link className="active" to="/student/quizzes">Quizzes</Link>
                    <Link to="/student/progress">My Progress</Link>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/">Logout</Link>
                </div>
            </aside>

            <main className="main-content">

                <header className="navbar">
                    <h3>My Quizzes</h3>

                    <div className="student-profile-menu">
                        <button
                            className="student-avatar-button"
                            onClick={() => setShowProfile(!showProfile)}
                        >
                            <span>Student</span>
                            <div className="avatar">S</div>
                        </button>

                        {showProfile && (
                            <div className="profile-dropdown">
                                <p className="profile-name">Student</p>
                                <Link to="/student/profile">My Profile</Link>
                                <Link to="/">Logout</Link>
                            </div>
                        )}
                    </div>
                </header>

                <section className="quiz-welcome">
                    <h1>Test Your Knowledge 📝</h1>
                    <p>Attempt quizzes and check your learning progress.</p>
                </section>

                {!activeQuiz ? (

                    <section className="quiz-list-section">

                        <h2>Available Quizzes</h2>

                        <div className="quiz-grid">

                            {loading ? (

                                <p>Loading quizzes...</p>

                            ) : error ? (

                                <p>{error}</p>

                            ) : quizzes.length === 0 ? (

                                <p>No quizzes available for your enrolled courses.</p>

                            ) : (

                                quizzes.map((quiz) => (

                                    <div className="student-quiz-card" key={quiz._id}>

                                        <div className="student-quiz-icon">🧠</div>

                                        <h3>{quiz.title}</h3>

                                        <p>{quiz.course?.title || 'Course'}</p>

                                        <div className="student-quiz-details">
                                            <span>
                                                ❓ {quiz.totalQuestions} Questions
                                            </span>

                                            <span>
                                                ⏱️ {quiz.duration} Minutes
                                            </span>
                                        </div>

                                        <button
                                            className="start-quiz-btn"
                                            onClick={() => startQuiz(quiz)}
                                        >
                                            Start Quiz
                                        </button>

                                    </div>

                                ))

                            )}

                        </div>

                    </section>

                ) : (

                    <section className="quiz-attempt-section">

                        <div className="quiz-attempt-heading">
                            <h2>{activeQuiz.title}</h2>

                            {!result && (
                                <button onClick={() => setActiveQuiz(null)}>
                                    Back to Quizzes
                                </button>
                            )}
                        </div>

                        {result ? (

                            <div className="quiz-result">
                                <h2>Quiz Completed! 🎉</h2>

                                <h3>
                                    Score: {result.score} / {result.totalQuestions}
                                </h3>

                                <p>Percentage: {result.percentage}%</p>

                                <button onClick={() => {
                                    setActiveQuiz(null);
                                    setResult(null);
                                    setAnswers({});
                                }}>
                                    Back to Quizzes
                                </button>
                            </div>

                        ) : (

                            <>
                                <p>
                                    Course: {activeQuiz.course}
                                </p>

                                {activeQuiz.questions?.map((question, index) => (

                                    <div className="quiz-question-card" key={index}>

                                        <h3>
                                            Q{index + 1}. {question.question}
                                        </h3>

                                        <div className="quiz-options">

                                            {question.options.map((option, optionIndex) => (

                                                <label key={optionIndex}>
                                                    <input
                                                        type="radio"
                                                        name={`question-${index}`}
                                                        checked={answers[index] === optionIndex}
                                                        onChange={() =>
                                                            selectAnswer(index, optionIndex)
                                                        }
                                                    />

                                                    {option}
                                                </label>

                                            ))}

                                        </div>

                                    </div>

                                ))}

                                <button
                                    className="start-quiz-btn"
                                    onClick={submitQuiz}
                                    disabled={!allAnswered || submitting}
                                >
                                    {submitting ? 'Submitting...' : 'Submit Quiz'}
                                </button>

                                {!allAnswered && (
                                    <p>Please answer all questions before submitting.</p>
                                )}
                            </>
                        )}

                    </section>

                )}

            </main>

        </div>
    );
}

export default Quizzes;