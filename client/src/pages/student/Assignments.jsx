import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './Assignments.css';

function Assignments() {
    const [showProfile, setShowProfile] = useState(false);
    const [assignments, setAssignments] = useState([]);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');

    // GET STUDENT ASSIGNMENTS
    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/assignments/student',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Assignments load nahi hue.');
                }

                setAssignments(data.assignments || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAssignments();
    }, [token]);

    // SUBMIT ASSIGNMENT
    const handleSubmit = async (assignmentId) => {
        const answer = answers[assignmentId];

        if (!answer || !answer.trim()) {
            alert('Please apna assignment answer likho.');
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/assignments/${assignmentId}/submit`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ answer })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Assignment submit nahi hua.');
            }

            alert('Assignment successfully submitted!');

            setAssignments(previous =>
                previous.map(assignment =>
                    assignment._id === assignmentId
                        ? { ...assignment, status: 'Submitted' }
                        : assignment
                )
            );

        } catch (err) {
            alert(err.message);
        }
    };

    const submittedCount = assignments.filter(
        a => a.status === 'Submitted'
    ).length;

    const pendingCount = assignments.length - submittedCount;

    return (
        <div className="dashboard">

            <aside className="sidebar">
                <h2 className="logo">LearnEase</h2>
                <p className="menu-title">MENU</p>

                <nav>
                    <Link to="/student">Dashboard</Link>
                    <Link to="/student/browse-courses">Browse Courses</Link>
                    <Link to="/student/my-courses">My Courses</Link>
                    <Link className="active" to="/student/assignments">Assignments</Link>
                    <Link to="/student/quizzes">Quizzes</Link>
                    <Link to="/student/progress">My Progress</Link>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/">Logout</Link>
                </div>
            </aside>

            <main className="main-content">

                <header className="navbar">
                    <h3>My Assignments</h3>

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

                <section className="assignment-welcome">
                    <h1>My Assignments 📝</h1>
                    <p>Manage your tasks and keep track of submissions.</p>
                </section>

                <section className="assignment-summary">

                    <div className="assignment-summary-card">
                        <h3>Total Assignments</h3>
                        <h2>{assignments.length}</h2>
                    </div>

                    <div className="assignment-summary-card">
                        <h3>Submitted</h3>
                        <h2>{submittedCount}</h2>
                    </div>

                    <div className="assignment-summary-card">
                        <h3>Pending</h3>
                        <h2>{pendingCount}</h2>
                    </div>

                </section>

                <section className="assignment-list-section">

                    <h2>Assignment List</h2>

                    {loading && <p>Loading assignments...</p>}

                    {error && <p>{error}</p>}

                    {!loading && !error && assignments.length === 0 && (
                        <p>No assignments available yet.</p>
                    )}

                    <div className="assignment-list">

                        {assignments.map(assignment => (

                            <div className="assignment-card" key={assignment._id}>

                                <div className="assignment-card-top">
                                    <div>
                                        <h3>{assignment.title}</h3>
                                        <p>{assignment.course?.title || 'Course'}</p>
                                    </div>

                                    <span className={
                                        assignment.status === 'Submitted'
                                            ? 'assignment-status submitted'
                                            : 'assignment-status pending'
                                    }>
                                        {assignment.status}
                                    </span>
                                </div>

                                <p>{assignment.description}</p>

                                <div className="assignment-details">
                                    <p>
                                        <strong>Instructor:</strong>{' '}
                                        {assignment.instructor?.name || 'Instructor'}
                                    </p>

                                    <p>
                                        <strong>Due Date:</strong>{' '}
                                        {assignment.dueDate
                                            ? new Date(assignment.dueDate).toLocaleDateString('en-IN')
                                            : 'Not specified'}
                                    </p>
                                </div>

                                {assignment.status !== 'Submitted' && (
                                    <>
                                        <textarea
                                            placeholder="Write your assignment answer here..."
                                            value={answers[assignment._id] || ''}
                                            onChange={e =>
                                                setAnswers(previous => ({
                                                    ...previous,
                                                    [assignment._id]: e.target.value
                                                }))
                                            }
                                            rows="4"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                marginTop: '12px',
                                                marginBottom: '12px',
                                                borderRadius: '8px',
                                                border: '1px solid #ccc',
                                                resize: 'vertical'
                                            }}
                                        />

                                        <button
                                            className="assignment-submit-btn"
                                            onClick={() => handleSubmit(assignment._id)}
                                        >
                                            Submit Assignment
                                        </button>
                                    </>
                                )}

                                {assignment.status === 'Submitted' && (
                                    <button
                                        className="assignment-submit-btn"
                                        disabled
                                    >
                                        Submitted
                                    </button>
                                )}

                            </div>

                        ))}

                    </div>

                </section>

            </main>
        </div>
    );
}

export default Assignments;