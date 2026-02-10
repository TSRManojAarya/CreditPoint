import React, { useEffect, useState } from 'react';
import { Edit, Trash2, Plus, Search } from 'lucide-react';
import api from '../../api';
import UserModal from '../../components/UserModal';
import './Admin.css';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [activeTab, setActiveTab] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        department: 'all',
        year: 'all'
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users');
            setUsers(res.data);
        } catch (err) {
            console.error('Failed to fetch users', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesTab = activeTab === 'all' || user.role === activeTab;
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = filters.department === 'all' || user.department === filters.department;
        const matchesYear = filters.year === 'all' || user.year === filters.year;

        return matchesTab && matchesSearch && matchesDept && matchesYear;
    });

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/users/${id}`);
            setUsers(users.filter(u => u._id !== id));
        } catch (err) {
            console.error('Failed to delete user', err);
            alert('Failed to delete user');
        }
    };

    const handleEdit = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setSelectedUser(null);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const handleSuccess = () => {
        fetchUsers();
    };

    const getRoleClass = (role) => {
        if (role === 'student') return 'role-student';
        if (role === 'teacher') return 'role-teacher';
        return 'role-admin';
    };

    if (loading) return <div>Loading...</div>;

    const tabs = [
        { id: 'all', label: 'All Users' },
        { id: 'admin', label: 'Admins' },
        { id: 'teacher', label: 'Teachers' },
        { id: 'student', label: 'Students' }
    ];

    // Dynamic filter options
    const departments = [...new Set(users.map(u => u.department))].filter(Boolean).sort();
    const years = [...new Set(users.map(u => u.year))].filter(Boolean).sort();

    return (
        <div className="user-management">
            <div className="management-header">
                <div>
                    <h1 className="admin-title">User Management</h1>
                    <p className="admin-subtitle">Manage students and faculty members</p>
                </div>
                <button className="add-user-btn" onClick={handleAdd}>
                    <Plus size={20} />
                    <span>Add User</span>
                </button>
            </div>

            <div className="control-bar">
                <div className="search-box">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="filters">
                    <select
                        value={filters.department}
                        onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                        className="filter-select"
                    >
                        <option value="all">All Departments</option>
                        {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>

                    <select
                        value={filters.year}
                        onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                        className="filter-select"
                    >
                        <option value="all">All Years</option>
                        {years.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="management-tabs">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Department</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map((user) => (
                                <tr key={user._id}>
                                    <td className="user-name">{user.name}</td>
                                    <td className="user-email">{user.email}</td>
                                    <td>
                                        <span className={`role-badge ${getRoleClass(user.role)}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="user-dept">{user.department || '-'}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="action-icon-btn edit-btn"
                                                onClick={() => handleEdit(user)}
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user._id)}
                                                className="action-icon-btn delete-btn"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                                    No {activeTab === 'all' ? 'users' : activeTab + 's'} found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <UserModal
                key={isModalOpen ? (selectedUser?._id || 'new') : 'closed'}
                isOpen={isModalOpen}
                onClose={handleModalClose}
                user={selectedUser}
                onSuccess={handleSuccess}
            />
        </div>
    );
};

export default UserManagement;
