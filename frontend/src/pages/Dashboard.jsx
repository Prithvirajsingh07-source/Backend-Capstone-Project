import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, Award, TrendingUp, Users, ClipboardList } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CertificateModal from '../components/CertificateModal';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [certCourse, setCertCourse] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const endpoint = user.role === 'admin' ? '/dashboard/admin' : '/dashboard/student';
        const res = await api.get(endpoint);
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [user.role]);

  if (loading) return <div className="container page-section">Loading dashboard analytics...</div>;
  if (!data) return <div className="container page-section">Unable to load dashboard.</div>;

  if (user.role === 'admin') {
    return (
      <div className="container page-section">
        <div className="page-header">
          <div>
            <h1>Instructor & Admin Dashboard</h1>
            <p className="muted">Manage courses, monitor student enrollments, and evaluate submissions.</p>
          </div>
          <Link to="/admin/create-course" className="btn btn-primary">+ Create New Course</Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <BookOpen size={24} className="accent-icon" />
            <div>
              <h3>{data.stats.totalCourses}</h3>
              <span>Active Courses</span>
            </div>
          </div>
          <div className="stat-card">
            <Users size={24} className="accent-icon" />
            <div>
              <h3>{data.stats.totalStudents}</h3>
              <span>Registered Students</span>
            </div>
          </div>
          <div className="stat-card">
            <ClipboardList size={24} className="accent-icon" />
            <div>
              <h3>{data.stats.totalAssignments}</h3>
              <span>Published Assignments</span>
            </div>
          </div>
          <div className="stat-card">
            <CheckCircle size={24} className="accent-icon" />
            <div>
              <h3>{data.stats.pendingGrades}</h3>
              <span>Pending Submissions</span>
            </div>
          </div>
        </div>

        <div className="grid-2 mt-2">
          <div className="card-box">
            <h3>Managed Courses</h3>
            <div className="stack-list mt-1">
              {data.courses.map((c) => (
                <div key={c._id} className="list-row">
                  <div>
                    <strong>{c.code} - {c.title}</strong>
                    <div className="muted">{c.enrolledStudents.length} Enrolled • {c.resources.length} Resources</div>
                  </div>
                  <Link to={`/courses/${c._id}`} className="btn btn-outline btn-sm">Manage</Link>
                </div>
              ))}
            </div>
          </div>

          <div className="card-box">
            <h3>Recent Student Submissions</h3>
            {data.recentSubmissions.length === 0 ? (
              <p className="muted mt-1">No submissions recorded yet.</p>
            ) : (
              <div className="stack-list mt-1">
                {data.recentSubmissions.map((s) => (
                  <div key={s._id} className="list-row">
                    <div>
                      <strong>{s.student?.name}</strong> — {s.assignment?.title}
                      <div className="muted">{s.course?.code} • Status: {s.status}</div>
                    </div>
                    <Link to={`/courses/${s.course?._id}`} className="btn btn-primary btn-sm">Grade</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // STUDENT DASHBOARD
  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>Student Academic Progress</h1>
          <p className="muted">Welcome back, {user.name} ({user.department})</p>
        </div>
        <Link to="/courses" className="btn btn-primary">Browse More Courses</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <BookOpen size={24} className="accent-icon" />
          <div>
            <h3>{data.stats.enrolledCount}</h3>
            <span>Enrolled Courses</span>
          </div>
        </div>
        <div className="stat-card">
          <CheckCircle size={24} className="accent-icon" />
          <div>
            <h3>{data.stats.submittedCount} / {data.stats.totalAssignments}</h3>
            <span>Assignments Submitted</span>
          </div>
        </div>
        <div className="stat-card">
          <TrendingUp size={24} className="accent-icon" />
          <div>
            <h3>{data.stats.averageScore}%</h3>
            <span>Average Grade Score</span>
          </div>
        </div>
        <div className="stat-card">
          <Award size={24} className="accent-icon" />
          <div>
            <h3>{data.courseProgress.filter((c) => c.certificateEligible).length}</h3>
            <span>Certificates Earned</span>
          </div>
        </div>
      </div>

      <h2 className="mt-2 mb-1">Enrolled Courses & Completion Tracker</h2>
      {data.courseProgress.length === 0 ? (
        <div className="empty-state">
          You are not enrolled in any courses yet. <Link to="/courses">Explore the Course Catalog</Link>
        </div>
      ) : (
        <div className="grid-2">
          {data.courseProgress.map((cp) => (
            <div key={cp.courseId} className="card-box">
              <div className="assign-header">
                <div>
                  <span className="course-code">{cp.code}</span>
                  <h3>{cp.title}</h3>
                </div>
                <strong>{cp.progressPercent}%</strong>
              </div>

              <div className="progress-bar mt-1">
                <div className="progress-fill" style={{ width: `${cp.progressPercent}%` }} />
              </div>

              <div className="course-meta mt-1">
                <span>Resources: {cp.completedResources}/{cp.totalResources}</span>
                <span>Assignments: {cp.completedAssignments}/{cp.totalAssignments}</span>
              </div>

              <div className="course-actions mt-1">
                <Link to={`/courses/${cp.courseId}`} className="btn btn-outline btn-sm">
                  Continue Learning
                </Link>
                {cp.certificateEligible && (
                  <button onClick={() => setCertCourse(cp)} className="btn btn-success btn-sm">
                    <Award size={15} /> View Certificate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {certCourse && (
        <CertificateModal
          studentName={user.name}
          courseTitle={certCourse.title}
          courseCode={certCourse.code}
          instructorName={certCourse.instructorName}
          onClose={() => setCertCourse(null)}
        />
      )}
    </div>
  );
}
