
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './Assignments.css';
import './InstructorDashboard.css';

const API_URL = 'http://localhost:5000/api';

function Assignments() {
    const token = localStorage.getItem('token');

    const [expandedAssignment, setExpandedAssignment] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        title: '',
        course: '',
        description: '',
        dueDate: ''
    });

    // FETCH INSTRUCTOR COURSES AND ASSIGNMENTS
    const fetchData = async () => {
        try {
            const [courseResponse, assignmentResponse] = await Promise.all([
                fetch(`${API_URL}/courses/my-courses`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),
                fetch(`${API_URL}/assignments/instructor`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ]);

            const courseData = await courseResponse.json();
            const assignmentData = await assignmentResponse.json();

            if (!courseResponse.ok || !courseData.success) {
                throw new Error(courseData.message || 'Failed to load courses');
            }

            if (!assignmentResponse.ok || !assignmentData.success) {
                throw new Error(assignmentData.message || 'Failed to load assignments');
            }

            setCourses(courseData.courses || []);
            setAssignments(assignmentData.assignments || []);

        } catch (error) {
            console.error('Assignment Page Error:', error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // CREATE ASSIGNMENT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/assignments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: form.title,
                    courseId: form.course,
                    description: form.description,
                    dueDate: form.dueDate
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Failed to create assignment');
            }

            alert('Assignment created successfully!');

            setForm({
                title: '',
                course: '',
                description: '',
                dueDate: ''
            });

            await fetchData();

        } catch (error) {
            console.error('Create Assignment Error:', error);
            alert(error.message);
        }
    };

    // DELETE ASSIGNMENT
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this assignment?')) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/assignments/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Failed to delete assignment');
            }

            alert('Assignment deleted successfully!');
            await fetchData();

        } catch (error) {
            console.error('Delete Assignment Error:', error);
            alert(error.message);
        }
    };

    return (
        <div className="instructor-dashboard">

            {/* SIDEBAR */}
            <aside className="instructor-sidebar">
                <h2>LearnEase</h2>

                <nav>
                    <Link to="/instructor">🏠 Dashboard</Link>
                    <Link to="/instructor/my-courses">📚 My Courses</Link>
                    <Link to="/instructor/create-course">➕ Create Course</Link>
                    <Link to="/instructor/lessons">📖 Lessons & Materials</Link>
                    <Link className="active" to="/instructor/assignments">📝 Assignments</Link>
                    <Link to="/instructor/quizzes">📊 Quizzes</Link>
                    <Link to="/instructor/students">👨‍🎓 Enrolled Students</Link>
                </nav>
            </aside>

            {/* MAIN CONTENT */}
            <main className="instructor-main">

                <div className="assignments-page">

                    <div className="assignments-header">
                        <h1>Assignments</h1>
                        <p>Create and manage assignments for your students.</p>
                    </div>

                    <div className="assignment-form-card">
                        <h2>➕ Create New Assignment</h2>
                        <p>Add assignment details and set a submission deadline.</p>

                        <form onSubmit={handleSubmit}>

                            <div className="assignment-form-grid">

                                <div className="assignment-field">
                                    <label>Assignment Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="Enter assignment title"
                                        value={form.title}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="assignment-field">
                                    <label>Select Course</label>
                                    <select
                                        name="course"
                                        value={form.course}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Choose Course</option>

                                        {courses.map((course) => (
                                            <option key={course._id} value={course._id}>
                                                {course.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="assignment-field">
                                    <label>Due Date</label>
                                    <input
                                        type="date"
                                        name="dueDate"
                                        min={new Date().toISOString().split('T')[0]}
                                        value={form.dueDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                            </div>

                            <div className="assignment-field">
                                <label>Assignment Description</label>
                                <textarea
                                    name="description"
                                    placeholder="Write assignment instructions..."
                                    value={form.description}
                                    onChange={handleChange}
                                    rows="4"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="create-assignment-btn"
                                disabled={courses.length === 0}
                            >
                                + Create Assignment
                            </button>

                            {courses.length === 0 && !loading && (
                                <p className="no-assignments">
                                    Please create a course first.
                                </p>
                            )}

                        </form>
                    </div>

                    <div className="assignment-list-card">

                        <div className="assignment-list-heading">
                            <div>
                                <h2>All Assignments</h2>
                                <p>View and manage your created assignments.</p>
                            </div>

                            <span>{assignments.length} Assignments</span>
                        </div>

                        <div className="assignment-table-wrapper">
                            <table className="assignment-table">

                                <thead>
                                    <tr>
                                        <th>Assignment</th>
                                        <th>Course</th>
                                        <th>Due Date</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {assignments.map((item) => (
                                        <tr key={item._id}>
                                            <td>{item.title}</td>
                                            <td>{item.course?.title || 'Course unavailable'}</td>
                                            <td>
                                                {new Date(item.dueDate).toLocaleDateString('en-IN')}
                                            </td>
                                            <td>
                                                <span className="assignment-status">
                                                    Active
                                                </span>
                                            </td>
                                           <td>
    <button
        type="button"
        className="assignment-submit-btn"
        onClick={() =>
            setExpandedAssignment(
                expandedAssignment === item._id ? null : item._id
            )
        }
    >
        {expandedAssignment === item._id
            ? 'Hide Answers'
            : `View Answers (${item.submissions?.length || 0})`}
    </button>

    {expandedAssignment === item._id && (
        <div style={{
            marginTop: '12px',
            minWidth: '220px',
            padding: '12px',
            background: '#f5f2ff',
            borderRadius: '8px'
        }}>
            <h4>Student Submissions</h4>

            {item.submissions?.length > 0 ? (
                item.submissions.map((submission, index) => (
                    <div
                        key={index}
                        style={{
                            marginTop: '12px',
                            padding: '10px',
                            background: '#fff',
                            borderRadius: '6px'
                        }}
                    >
                        <strong>
                            {submission.student?.name || 'Student'}
                        </strong>

                        <p>{submission.student?.email || ''}</p>

                        <p style={{
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere'
                        }}>
                            <strong>Answer:</strong>{' '}
                            {submission.answer || 'No answer available'}
                        </p>

                        <small>
                            Submitted: {
                                submission.submittedAt
                                    ? new Date(submission.submittedAt).toLocaleString('en-IN')
                                    : 'Not available'
                            }
                        </small>
                    </div>
                ))
            ) : (
                <p>No submissions yet.</p>
            )}
        </div>
    )}

    <br />

    <button
        className="assignment-delete-btn"
        onClick={() => handleDelete(item._id)}
        style={{ marginTop: '8px' }}
    >
        Delete
    </button>
</td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                            {!loading && assignments.length === 0 && (
                                <p className="no-assignments">
                                    No assignments created yet.
                                </p>
                            )}

                            {loading && (
                                <p className="no-assignments">
                                    Loading assignments...
                                </p>
                            )}

                        </div>
                    </div>

                </div>

            </main>
        </div>
    );
}

export default Assignments;
