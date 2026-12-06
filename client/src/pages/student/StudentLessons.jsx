import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../../App.css';
import './StudentLessons.css';

function StudentLessons() {

    const { courseId } = useParams();

    const [lessons, setLessons] = useState([]);
    const [courseTitle] = useState('Course Lessons');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [completingId, setCompletingId] = useState('');

    // Fetch Student Lessons
    useEffect(() => {

        const fetchLessons = async () => {

            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    throw new Error('Please login first.');
                }

                const response = await fetch(
                    `http://localhost:5000/api/lessons/student/${courseId}`,
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to load lessons'
                    );
                }

                setLessons(data.lessons || []);

            } catch (err) {
                console.error('Student Lessons Error:', err);
                setError(err.message);

            } finally {
                setLoading(false);
            }
        };

        fetchLessons();

    }, [courseId]);

    // Mark Lesson Complete
    const handleMarkComplete = async (lessonId) => {

        try {
            setCompletingId(lessonId);
            setActionError('');

            const token = localStorage.getItem('token');

            const response = await fetch(
                `http://localhost:5000/api/lessons/student/complete/${lessonId}`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to complete lesson'
                );
            }

            // Update lesson status on the page
            setLessons((previousLessons) =>
                previousLessons.map((lesson) =>
                    lesson._id === lessonId
                        ? { ...lesson, completed: true }
                        : lesson
                )
            );

        } catch (err) {
            console.error('Complete Lesson Error:', err);
            setActionError(err.message);

        } finally {
            setCompletingId('');
        }
    };

    const completedCount = lessons.filter(
        (lesson) => lesson.completed
    ).length;

    return (
        <div className="dashboard">

            <aside className="sidebar">

                <h2 className="logo">LearnEase</h2>

                <p className="menu-title">MENU</p>

                <nav>
                    <Link to="/student">Dashboard</Link>

                    <Link to="/student/browse-courses">
                        Browse Courses
                    </Link>

                    <Link className="active" to="/student/my-courses">
                        My Courses
                    </Link>

                    <Link to="/student/assignments">
                        Assignments
                    </Link>

                    <Link to="/student/quizzes">
                        Quizzes
                    </Link>

                    <Link to="/student/progress">
                        My Progress
                    </Link>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/">Logout</Link>
                </div>

            </aside>

            <main className="main-content">

                <header className="navbar">

                    <h3>{courseTitle}</h3>

                    <Link
                        to="/student/my-courses"
                        className="student-back-link"
                    >
                        ← Back to My Courses
                    </Link>

                </header>

                <section className="student-lessons-welcome">

                    <h1>📚 Course Lessons</h1>

                    <p>
                        Learn step by step using lessons and study materials.
                    </p>

                </section>

                <section className="student-lessons-section">

                    <div className="student-lessons-heading">

                        <h2>Available Lessons</h2>

                        <span>
                            {completedCount} / {lessons.length} Completed
                        </span>

                    </div>

                    {actionError && (
                        <div className="student-no-lessons student-lesson-error">
                            {actionError}
                        </div>
                    )}

                    {loading ? (

                        <div className="student-no-lessons">
                            Loading lessons...
                        </div>

                    ) : error ? (

                        <div className="student-no-lessons student-lesson-error">
                            {error}
                        </div>

                    ) : lessons.length === 0 ? (

                        <div className="student-no-lessons">

                            <h3>No Lessons Available Yet 📖</h3>

                            <p>
                                Your instructor has not added any lessons
                                to this course yet.
                            </p>

                        </div>

                    ) : (

                        <div className="student-lessons-list">

                            {lessons.map((lesson, index) => (

                                <div
                                    className="student-lesson-card"
                                    key={lesson._id}
                                >

                                    <div className="student-lesson-number">
                                        {index + 1}
                                    </div>

                                    <div className="student-lesson-details">

                                        <h3>{lesson.title}</h3>

                                        {lesson.description && (
                                            <p className="student-lesson-description">
                                                {lesson.description}
                                            </p>
                                        )}

                                        {lesson.content && (

                                            <div className="student-lesson-content">

                                                <h4>Lesson Content</h4>

                                                <p>{lesson.content}</p>

                                            </div>

                                        )}

                                        <div className="student-lesson-links">

                                            {lesson.videoUrl && (
                                                <a
                                                    href={lesson.videoUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    🎥 Watch Video Lecture
                                                </a>
                                            )}

                                            {lesson.materialsUrl && (
                                                <a
                                                    href={lesson.materialsUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    📄 Open Study Material
                                                </a>
                                            )}

                                        </div>

                                        <div className="student-lesson-action">

                                            {lesson.completed ? (

                                                <button
                                                    type="button"
                                                    disabled
                                                >
                                                    ✓ Completed
                                                </button>

                                            ) : (

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleMarkComplete(lesson._id)
                                                    }
                                                    disabled={
                                                        completingId === lesson._id
                                                    }
                                                >
                                                    {completingId === lesson._id
                                                        ? 'Saving...'
                                                        : 'Mark as Complete'}
                                                </button>

                                            )}

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default StudentLessons;