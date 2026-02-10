import React from 'react';
import './DashboardChart.css';

const DashboardChart = ({ type, data, title }) => {
    if (!data || data.length === 0) {
        return (
            <div className="chart-empty">
                <p>No data available for {title}</p>
            </div>
        );
    }

    // Simple Bar Chart Implementation using CSS
    if (type === 'bar') {
        const maxValue = Math.max(...data.map(d => d.value));

        return (
            <div className="bar-chart">
                {data.map((item, index) => (
                    <div key={index} className="bar-column">
                        <div className="bar-label">{item.label}</div>
                        <div className="bar-track">
                            <div
                                className="bar-fill"
                                style={{
                                    height: `${(item.value / maxValue) * 100}%`,
                                    backgroundColor: item.color || '#6366f1'
                                }}
                            >
                                <span className="bar-value-tooltip">{item.value}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // Simple Horizontal Bar Chart (for Top Performers or small spaces)
    if (type === 'horizontal-bar') {
        const maxValue = Math.max(...data.map(d => d.value));

        return (
            <div className="horizontal-bar-chart">
                {data.map((item, index) => (
                    <div key={index} className="h-bar-item">
                        <div className="h-bar-label">{item.label}</div>
                        <div className="h-bar-track">
                            <div
                                className="h-bar-fill"
                                style={{
                                    width: `${(item.value / maxValue) * 100}%`,
                                    backgroundColor: item.color || '#6366f1'
                                }}
                            >
                                <span className="h-bar-value">{item.value}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // Pie Chart Mock (Stat segments)
    if (type === 'segments') {
        const total = data.reduce((acc, curr) => acc + curr.value, 0);

        return (
            <div className="chart-segments">
                {data.map((item, index) => (
                    <div key={index} className="segment-item">
                        <div className="segment-info">
                            <span className="segment-dot" style={{ backgroundColor: item.color }}></span>
                            <span className="segment-label">{item.label}</span>
                            <span className="segment-percent">{Math.round((item.value / total) * 100)}%</span>
                        </div>
                        <div className="segment-bar-bg">
                            <div
                                className="segment-bar-fill"
                                style={{
                                    width: `${(item.value / total) * 100}%`,
                                    backgroundColor: item.color
                                }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return <div>Unsupported chart type</div>;
};

export default DashboardChart;
