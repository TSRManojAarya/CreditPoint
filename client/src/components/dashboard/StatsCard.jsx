import React from 'react';
import './DashboardComponents.css';

const StatsCard = ({ title, value, icon: Icon, color, trend }) => {
    // Helper to extract background color for the icon wrapper since 'color' prop comes as a tailwind class
    // We'll map common tailwind colors to inline styles or classes if needed, 
    // but for now let's assume 'color' prop might need adjustment in parent or we use inline style if it's dynamic.
    // However, looking at usage, it's likely 'bg-blue-500' etc. 
    // To handle this without tailwind, we can use a style object or utility function mapping.
    // Simpler approach: Pass the color code or name directly, or handle common cases.

    // For this refactor, let's assume color is passed as a style object or we map it. 
    // Check usage in StudentDashboard later. For now, let's use inline style for background if it's a hex, or mapped class.

    // Actually, looking at the previous code: `className={\`p-3 rounded-xl \${color}\`}`
    // If color is 'bg-blue-500', we need to handle that.

    const getBgColor = (twClass) => {
        if (!twClass) return 'var(--primary-color)';
        if (twClass.includes('blue')) return 'var(--primary-color)';
        if (twClass.includes('green')) return 'var(--success-color)';
        if (twClass.includes('purple')) return '#8b5cf6';
        if (twClass.includes('orange')) return '#f97316';
        return 'var(--primary-color)';
    };

    return (
        <div className="dashboard-card">
            <div className="stats-card-content">
                <div>
                    <p className="stats-label">{title}</p>
                    <h3 className="stats-value">{value}</h3>
                    {trend && (
                        <p className={`stats-trend ${trend > 0 ? 'positive' : 'negative'}`}>
                            {trend > 0 ? '+' : ''}{trend}% from last month
                        </p>
                    )}
                </div>
                <div className="stats-icon-wrapper" style={{ backgroundColor: getBgColor(color) }}>
                    <Icon size={24} />
                </div>
            </div>
        </div>
    );
};

export default StatsCard;
