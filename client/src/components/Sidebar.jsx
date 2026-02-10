import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Award, Users, FileText, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ role }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const links = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['student', 'teacher', 'admin'] },
        { name: 'Achievements', icon: Award, path: '/achievements', roles: ['student'] },
        { name: 'Upload Achievement', icon: FileText, path: '/upload', roles: ['student'] },
        { name: 'Verification', icon: FileText, path: '/verification', roles: ['teacher', 'admin'] },
        { name: 'Leaderboard', icon: Users, path: '/leaderboard', roles: ['student', 'teacher', 'admin'] },
        { name: 'Admin Leaderboard', icon: Users, path: '/admin-leaderboard', roles: ['admin'] },
        { name: 'Manage Users', icon: Users, path: '/users', roles: ['admin'] },
        { name: 'Settings', icon: Settings, path: '/settings', roles: ['admin'] },
    ];

    const filteredLinks = links.filter(link => link.roles.includes(role));

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="logo-icon">CP</div>
                <span className="logo-text">CreditPoint</span>
            </div>

            <nav className="sidebar-nav">
                <ul className="nav-list">
                    {filteredLinks.map((link) => (
                        <li key={link.path}>
                            <NavLink
                                to={link.path}
                                className={({ isActive }) =>
                                    `nav-link ${isActive ? 'active' : ''}`
                                }
                            >
                                <link.icon size={20} />
                                <span>{link.name}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
