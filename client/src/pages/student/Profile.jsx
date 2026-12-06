import React from 'react';
import './Profile.css';
import { Link } from 'react-router-dom';

function Profile() {
    const student = {
        name: 'Rahul Sharma',
        email: 'rahul@example.com',
        role: 'Student',
        course: 'BCA',
        joined: 'November 2026'
    };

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
                    <Link to="/student/progress">My Progress</Link>
                    <Link className="active" to="/student/profile">Profile</Link>
                </nav>
            </aside>

            <main className="main-content">

                <div className="navbar">
                    <h2>My Profile</h2>
                </div>

                <section className="profile-container">

                    <div className="profile-overview">
                        <div className="profile-avatar">
                            {student.name.charAt(0).toUpperCase()}
                        </div>

                        <h2>{student.name}</h2>
                        <span className="profile-role">{student.role}</span>

                        <p className="profile-email">{student.email}</p>
                    </div>

                    <div className="profile-information">

                        <div className="profile-section-heading">
                            <h3>Personal Information</h3>
                            <p>Your personal account details</p>
                        </div>

                        <div className="profile-grid">

                            <div className="profile-info">
                                <span>Full Name</span>
                                <strong>{student.name}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Email Address</span>
                                <strong>{student.email}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Account Role</span>
                                <strong>{student.role}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Course</span>
                                <strong>{student.course}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Joined On</span>
                                <strong>{student.joined}</strong>
                            </div>

                        </div>
                    </div>

                </section>

            </main>
        </div>
    );
}

export default Profile;