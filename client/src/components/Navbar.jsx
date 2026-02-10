import React from 'react';
import { Bell, Search } from 'lucide-react';
import './Navbar.css';

const Navbar = ({ user }) => {
    return (
        <header className="navbar">
            <div className="navbar-search">
                <Search className="search-icon" size={18} />
                <input
                    type="text"
                    placeholder="Search achievements..."
                    className="search-input"
                />
            </div>

            <div className="navbar-actions">
                <button className="notification-btn">
                    <Bell size={20} />
                    <span className="notification-badge"></span>
                </button>

                <div className="user-profile">
                    <div className="user-info">
                        <p className="user-name">{user?.name || 'User Name'}</p>
                        <p className="user-role">{user?.role || 'Role'}</p>
                    </div>
                    <div className="user-avatar">
                        {user?.name?.[0] || 'U'}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
