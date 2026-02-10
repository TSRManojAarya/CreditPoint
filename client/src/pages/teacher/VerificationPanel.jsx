import React, { useEffect, useState } from 'react';
import { Check, X, Clock, ExternalLink, Calculator } from 'lucide-react';
import api from '../../api';
import './Teacher.css';

const VerificationPanel = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [customPoints, setCustomPoints] = useState({}); // Track custom points per submission

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            const res = await api.get('/achievements');
            // Filter only pending on frontend for now, or backend can support query
            const pending = res.data.filter(a => a.status === 'pending');
            setSubmissions(pending);

            // Initialize custom points with calculated values
            const initialPoints = {};
            pending.forEach(sub => {
                initialPoints[sub._id] = calculatePoints(sub);
            });
            setCustomPoints(initialPoints);
        } catch (err) {
            console.error('Failed to fetch submissions', err);
        } finally {
            setLoading(false);
        }
    };

    const calculatePoints = (achievement) => {
        const basePoints = {
            'College': 20,
            'Inter-college': 40,
            'State': 75,
            'National': 150
        };
        const typeMultiplier = {
            'Technical': 1.5,
            'Sports': 1.2,
            'Cultural': 1.0,
            'Seminar': 0.8
        };

        const base = basePoints[achievement.level] || 20;
        const multiplier = typeMultiplier[achievement.type] || 1.0;
        return Math.round(base * multiplier);
    };

    const handlePointsChange = (id, value) => {
        setCustomPoints({
            ...customPoints,
            [id]: parseInt(value) || 0
        });
    };

    const handleAction = async (id, status) => {
        try {
            const payload = { status };

            // Include custom points if approving
            if (status === 'approved') {
                payload.points = customPoints[id];
            }

            await api.patch(`/achievements/${id}/verify`, payload);
            // Remove from list or refresh
            setSubmissions(submissions.filter(s => s._id !== id));

            // Clean up custom points
            const newCustomPoints = { ...customPoints };
            delete newCustomPoints[id];
            setCustomPoints(newCustomPoints);
        } catch (err) {
            console.error(`Failed to ${status} submission`, err);
            alert('Action failed');
        }
    };

    if (loading) return <div>Loading...</div>;

    if (submissions.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-icon">
                    <Check size={32} />
                </div>
                <h2 className="empty-title">All Caught Up!</h2>
                <p className="empty-subtitle">No pending submissions to verify.</p>
            </div>
        );
    }

    return (
        <div className="teacher-dashboard">
            <div className="verification-header">
                <div>
                    <h1 className="header-title">Pending Verifications</h1>
                    <p className="header-subtitle">Review and approve student achievements</p>
                </div>
                <span className="pending-badge">
                    {submissions.length} Pending
                </span>
            </div>

            <div className="submissions-list">
                {submissions.map((submission) => (
                    <div key={submission._id} className="submission-card">
                        <div className="submission-preview">
                            {submission.proofUrl ? (
                                submission.proofUrl.endsWith('.pdf') ?
                                    <span className="text-xs p-2 text-center break-all">{submission.proofUrl.split('\\').pop()}</span> :
                                    <img src={`http://localhost:5000/${submission.proofUrl}`} alt="Proof" className="preview-image" />
                            ) : (
                                <span className="text-xs">No Preview</span>
                            )}
                        </div>

                        <div className="submission-details">
                            <div className="submission-info-header">
                                <div>
                                    <h3 className="submission-title">{submission.title}</h3>
                                    <p className="submission-author">by <span className="author-highlight">{submission.student?.name || 'Unknown'}</span></p>
                                </div>
                                <span className="submission-date">{new Date(submission.date).toLocaleDateString()}</span>
                            </div>

                            <div className="submission-tags">
                                <span className="tag">{submission.type}</span>
                                <span className="tag">{submission.level}</span>
                            </div>

                            {submission.description && (
                                <p className="submission-description">{submission.description}</p>
                            )}

                            {submission.proofUrl && (
                                <a
                                    href={`http://localhost:5000/${submission.proofUrl}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="proof-link"
                                >
                                    <ExternalLink size={16} />
                                    <span>View Certificate Proof</span>
                                </a>
                            )}

                            {/* Points Assignment Section */}
                            <div className="points-assignment">
                                <div className="points-info">
                                    <Calculator size={16} />
                                    <span className="points-label">Credit Points:</span>
                                </div>
                                <div className="points-input-group">
                                    <input
                                        type="number"
                                        min="0"
                                        max="500"
                                        value={customPoints[submission._id] || 0}
                                        onChange={(e) => handlePointsChange(submission._id, e.target.value)}
                                        className="points-input"
                                        placeholder="Points"
                                    />
                                    <span className="points-hint">
                                        Auto: {calculatePoints(submission)} pts
                                    </span>
                                </div>
                            </div>

                            <div className="submission-actions">
                                <button
                                    onClick={() => handleAction(submission._id, 'approved')}
                                    className="action-btn-approve"
                                >
                                    <Check size={16} /> Approve
                                </button>
                                <button
                                    onClick={() => handleAction(submission._id, 'rejected')}
                                    className="action-btn-reject"
                                >
                                    <X size={16} /> Reject
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VerificationPanel;
