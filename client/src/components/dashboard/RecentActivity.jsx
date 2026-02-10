import React from 'react';
import { CheckCircle, Clock, XCircle } from 'lucide-react';
import './DashboardComponents.css';

const RecentActivity = ({ activities }) => {
    const getStatusIcon = (status) => {
        switch (status) {
            case 'approved': return <CheckCircle size={16} className="text-approved" />;
            case 'pending': return <Clock size={16} className="text-pending" />;
            case 'rejected': return <XCircle size={16} className="text-rejected" />;
            default: return <Clock size={16} />;
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'approved': return 'status-approved';
            case 'pending': return 'status-pending';
            case 'rejected': return 'status-rejected';
            default: return '';
        }
    };

    return (
        <div className="dashboard-card">
            <h3 className="card-title">Recent Activity</h3>

            <div className="activity-list">
                {activities.map((item, index) => (
                    <div key={index} className="activity-item">
                        <div className="activity-timeline">
                            <div className={`activity-icon-wrapper ${getStatusClass(item.status)}`}>
                                {getStatusIcon(item.status)}
                            </div>
                            {index !== activities.length - 1 && (
                                <div className="activity-line"></div>
                            )}
                        </div>

                        <div className="activity-content">
                            <div className="activity-header">
                                <div>
                                    <h4 className="activity-title">{item.title}</h4>
                                    <p className="activity-description">{item.description}</p>
                                </div>
                                <span className="activity-date">{item.date}</span>
                            </div>
                            <div className="activity-meta">
                                <span className={`status-badge ${getStatusClass(item.status)}`}>
                                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                </span>
                                <span className="meta-category">• {item.category}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RecentActivity;
