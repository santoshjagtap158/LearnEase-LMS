
import React, { useEffect, useState } from 'react';
import './MyProgress.css';
import { Link } from 'react-router-dom';

function MyProgress() {
    const [showProfile, setShowProfile] = useState(false);
    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'http://localhost:5000/api/progress',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || 'Progress load nahi ho paya.');
                }

                setProgress(data.progress);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, []);

    return (
        <div className="dashboard">

            <aside className="sidebar">
                <h2>LearnEase</h2>

                <nav>
                    <Link to="/student">Dashboard</Link>
                    <Link to="/student/browse-courses">Browse Courses</Link>
                    <Link to="/student/my-courses">My Courses</Link>
                    <Link to="/student/assignments">Assignments</Link>
                    <Link to="/student/quizzes">Quizzes</Link>
                    <Link to="/student/progress" className="active">
                        My Progress
                    </Link>
                </nav>
            </aside>

            <main className="main-content">

                <header className="navbar">
                    <h2>My Learning Progress</h2>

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

                {loading ? (
                    <p>Loading progress...</p>
                ) : error ? (
                    <p className="error-message">{error}</p>
                ) : progress ? (
                    <>
                        <section className="progress-summary">

                            <div className="progress-summary-card">
                                <h3>{progress.totalCourses}</h3>
                                <p>Enrolled Courses</p>
                            </div>

                            <div className="progress-summary-card">
                                <h3>{progress.completedCourses}</h3>
                                <p>Completed Courses</p>
                            </div>

                            <div className="progress-summary-card">
                                <h3>{progress.activeCourses}</h3>
                                <p>Active Courses</p>
                            </div>

                            <div className="progress-summary-card">
                                <h3>{progress.averageQuizPercentage}%</h3>
                                <p>Average Quiz Score</p>
                            </div>

                        </section>

                        <section className="course-progress-section">
                            <h2>My Enrolled Courses</h2>

                            {progress.enrollments.length === 0 ? (
                                <p>You have not enrolled in any courses yet.</p>
                            ) : (
                                progress.enrollments.map((item) => (
                                    <div
                                        className="course-progress-card"
                                        key={item._id}
                                    >
                                        <div className="course-progress-info">
                                            <div>
                                                <h3>
                                                    {item.course?.title || 'Course unavailable'}
                                                </h3>
                                                <p>
                                                    Category: {item.course?.category || 'N/A'}
                                                </p>
                                                <p>
                                                    Duration: {item.course?.duration || 'N/A'}
                                                </p>
                                            </div>

                                            <strong>{item.status}</strong>
                                        </div>
                                    </div>
                                ))
                            )}
                        </section>

                        <section className="course-progress-section">
                            <h2>Quiz Performance</h2>

                            <p>
                                Total Attempts: {progress.totalAttempts}
                            </p>

                            <p>
                                Correct Answers: {progress.totalCorrectAnswers}
                                {' / '}
                                {progress.totalQuestions}
                            </p>

                            {progress.quizResults.length === 0 ? (
                                <p>No quiz attempts yet.</p>
                            ) : (
                                progress.quizResults.map((result, index) => (
                                    <div
                                        className="course-progress-card"
                                        key={`${result.quizTitle}-${index}`}
                                    >
                                        <div className="course-progress-info">
                                            <div>
                                                <h3>{result.quizTitle}</h3>
                                                <p>{result.courseTitle}</p>
                                                <p>
                                                    Score: {result.score} / {result.totalQuestions}
                                                </p>
                                            </div>

                                            <strong>{result.percentage}%</strong>
                                        </div>
                                    </div>
                                ))
                            )}
                        </section>
                    </>
                ) : null}

            </main>
        </div>
    );
}

export default MyProgress;
