
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './EnrolledStudents.css';
import './InstructorDashboard.css';

function EnrolledStudents() {

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        const fetchStudents = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'http://localhost:5000/api/enrollments/instructor/students',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch students');
                }

                const formattedStudents = data.enrollments.map(item => ({
                    id: item._id,
                    name: item.student?.name || 'Unknown Student',
                    email: item.student?.email || 'N/A',
                    course: item.course?.title || 'Unknown Course',
                    date: item.enrolledAt
                        ? new Date(item.enrolledAt).toLocaleDateString('en-IN')
                        : 'N/A',
                    status: item.status || 'Active'
                }));

                setStudents(formattedStudents);

            } catch (error) {
                console.log('Fetch Students Error:', error.message);
                setError(error.message);

            } finally {
                setLoading(false);
            }
        };

        fetchStudents();

    }, []);

    const totalCourses = [
        ...new Set(students.map(student => student.course))
    ].length;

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
                    <Link to="/instructor/assignments">📝 Assignments</Link>
                    <Link to="/instructor/quizzes">📊 Quizzes</Link>

                    <Link className="active" to="/instructor/students">
                        👨‍🎓 Enrolled Students
                    </Link>
                </nav>

            </aside>

            {/* MAIN CONTENT */}
            <main className="instructor-main">

                <div className="enrolled-page">

                    <div className="enrolled-header">
                        <div>
                            <h1>Enrolled Students</h1>
                            <p>View and manage students enrolled in your courses.</p>
                        </div>
                    </div>

                    {/* STATS */}
                    <div className="enrolled-stats">

                        <div className="enrolled-stat-card">
                            <div className="enrolled-stat-icon purple">👨‍🎓</div>
                            <div>
                                <p>Total Students</p>
                                <h2>{students.length}</h2>
                            </div>
                        </div>

                        <div className="enrolled-stat-card">
                            <div className="enrolled-stat-icon green">📚</div>
                            <div>
                                <p>Active Enrollments</p>
                                <h2>
                                    {students.filter(s => s.status === 'Active').length}
                                </h2>
                            </div>
                        </div>

                        <div className="enrolled-stat-card">
                            <div className="enrolled-stat-icon blue">📖</div>
                            <div>
                                <p>Available Courses</p>
                                <h2>{totalCourses}</h2>
                            </div>
                        </div>

                    </div>

                    {/* STUDENT LIST */}
                    <div className="enrolled-list-card">

                        <div className="enrolled-list-heading">
                            <div>
                                <h2>Student List</h2>
                                <p>All students enrolled in your courses.</p>
                            </div>

                            <span>{students.length} Students</span>
                        </div>

                        <div className="enrolled-table-wrapper">

                            {loading ? (

                                <p className="no-students">
                                    Loading students...
                                </p>

                            ) : error ? (

                                <p className="no-students">
                                    {error}
                                </p>

                            ) : students.length === 0 ? (

                                <p className="no-students">
                                    No students enrolled yet.
                                </p>

                            ) : (

                                <table className="enrolled-table">

                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Email</th>
                                            <th>Course</th>
                                            <th>Enrolled Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {students.map((student) => (

                                            <tr key={student.id}>

                                                <td>
                                                    <div className="student-name-cell">
                                                        <div className="student-avatar">
                                                            {student.name.charAt(0)}
                                                        </div>

                                                        <strong>{student.name}</strong>
                                                    </div>
                                                </td>

                                                <td>{student.email}</td>
                                                <td>{student.course}</td>
                                                <td>{student.date}</td>

                                                <td>
                                                    <span className="student-status">
                                                        {student.status}
                                                    </span>
                                                </td>

                                            </tr>

                                        ))}
                                    </tbody>

                                </table>

                            )}

                        </div>
                    </div>

                </div>

            </main>

        </div>
    );
}

export default EnrolledStudents;