import React from 'react';
import { Award, Printer, X } from 'lucide-react';

export default function CertificateModal({ studentName, courseTitle, courseCode, instructorName, onClose }) {
  const certId = `SLMS-${courseCode}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const issueDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="modal-backdrop">
      <div className="modal-card certificate-wrapper">
        <div className="modal-header no-print">
          <h3>Verified Course Completion Certificate</h3>
          <button onClick={onClose} className="icon-btn"><X size={20} /></button>
        </div>

        <div className="certificate-canvas" id="printable-certificate">
          <div className="cert-border">
            <Award size={48} className="cert-icon" />
            <p className="cert-subtitle">SMART LEARNING MANAGEMENT SYSTEM</p>
            <h1 className="cert-title">Certificate of Completion</h1>
            <p className="cert-body">This is to certify that</p>
            <h2 className="cert-student">{studentName}</h2>
            <p className="cert-body">has successfully completed all modules and assessments for</p>
            <h3 className="cert-course">{courseTitle} ({courseCode})</h3>

            <div className="cert-footer">
              <div>
                <strong>{instructorName}</strong>
                <span>Course Instructor</span>
              </div>
              <div>
                <strong>{issueDate}</strong>
                <span>Date Issued</span>
              </div>
              <div>
                <strong>{certId}</strong>
                <span>Verification ID</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-actions no-print">
          <button onClick={() => window.print()} className="btn btn-primary">
            <Printer size={16} /> Print / Save as PDF
          </button>
          <button onClick={onClose} className="btn btn-outline">Close</button>
        </div>
      </div>
    </div>
  );
}
