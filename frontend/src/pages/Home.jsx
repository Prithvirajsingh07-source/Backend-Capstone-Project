import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, Award, MessageSquare, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero-content">
          <span className="pill-tag">MERN Stack Academic Platform</span>
          <h1>Empowering Digital Learning, Assignments & Progress Analytics</h1>
          <p>
            Access structured lecture notes, download course PDFs, submit assignments, participate in live course Q&A forums, and earn verifiable completion certificates.
          </p>
          <div className="hero-cta">
            <Link to="/courses" className="btn btn-primary btn-lg">
              Explore Courses <ArrowRight size={18} />
            </Link>
            {user ? (
              <Link to="/dashboard" className="btn btn-outline btn-lg">
                Go to Dashboard
              </Link>
            ) : (
              <Link to="/register" className="btn btn-outline btn-lg">
                Create Student / Admin Account
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="container features-section">
        <h2 className="section-heading">Platform Capabilities</h2>
        <div className="grid-3">
          <div className="feature-card">
            <BookOpen size={28} className="accent-icon" />
            <h3>Structured Course Library</h3>
            <p>Browse categorized courses, enroll in one click, and access uploaded PDFs and lecture notes anytime.</p>
          </div>
          <div className="feature-card">
            <CheckCircle size={28} className="accent-icon" />
            <h3>Assignment & Grading Workflow</h3>
            <p>Submit solutions online with file/repo links and receive detailed marks and instructor feedback.</p>
          </div>
          <div className="feature-card">
            <ShieldCheck size={28} className="accent-icon" />
            <h3>Role-Based Dashboards</h3>
            <p>Dedicated portals for Students to track progress and Admins/Instructors to manage courses and grades.</p>
          </div>
          <div className="feature-card">
            <MessageSquare size={28} className="accent-icon" />
            <h3>Interactive Course Q&A Forum</h3>
            <p>Ask technical questions directly inside each course module and get answers from peers and instructors.</p>
          </div>
          <div className="feature-card">
            <Award size={28} className="accent-icon" />
            <h3>Completion Certificates</h3>
            <p>Automatically unlock and print a unique, verifiable completion certificate upon reaching 100% progress.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
