import React, { useState } from 'react';
import { Upload, X, Check, AlertCircle } from 'lucide-react';
import api from '../../api';
import { useNavigate } from 'react-router-dom';
import './Student.css';
import '../Login.css'; // Reusing form styles

const UploadAchievement = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        type: 'Technical',
        level: 'College',
        date: '',
        description: '',
        prize: '',
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            if (file) data.append('proof', file);

            await api.post('/achievements', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate('/dashboard');
        } catch (err) {
            setError('Failed to upload achievement. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    return (
        <div className="upload-container">
            <div className="upload-header">
                <h1 className="header-title">Upload Achievement</h1>
                <p className="header-subtitle">Submit your certificate for verification</p>
            </div>

            <form onSubmit={handleSubmit} className="upload-form">
                {error && (
                    <div className="error-message">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}
                <div className="form-group">
                    <label className="form-label">Achievement Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g. 1st Place in Hackathon"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Date</label>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className="form-input"
                        required
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="form-input"
                        >
                            <option>Technical</option>
                            <option>Cultural</option>
                            <option>Sports</option>
                            <option>Seminar</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Level</label>
                        <select
                            name="level"
                            value={formData.level}
                            onChange={handleChange}
                            className="form-input"
                        >
                            <option>College</option>
                            <option>Inter-college</option>
                            <option>State</option>
                            <option>National</option>
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">Cash Prize (Optional)</label>
                    <input
                        type="number"
                        name="prize"
                        value={formData.prize}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Amount in ₹"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        className="form-input"
                        placeholder="Brief details about the event..."
                        maxLength={200}
                        style={{ resize: 'none' }}
                    ></textarea>
                    <p className="char-count">{formData.description.length}/200</p>
                </div>

                <div className="form-group">
                    <label className="form-label">Certificate Proof</label>
                    <div className="file-upload-area">
                        <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            className="file-input"
                            required
                        />
                        {file ? (
                            <div className="upload-success">
                                <Check size={32} className="mb-2" />
                                <span className="font-medium">{file.name}</span>
                            </div>
                        ) : (
                            <div className="upload-placeholder">
                                <Upload size={32} className="mb-2" />
                                <span className="font-medium">Click to upload or drag and drop</span>
                                <span className="text-xs mt-1">PDF, JPG, PNG up to 5MB</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="form-actions">
                    <button type="button" onClick={() => navigate(-1)} className="cancel-btn">
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="submit-btn"
                        style={{ flex: 1 }}
                    >
                        {loading ? 'Submitting...' : 'Submit for Approval'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UploadAchievement;
