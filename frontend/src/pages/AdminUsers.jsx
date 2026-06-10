import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FaTrash, FaCheck, FaTimes, FaUserEdit } from 'react-icons/fa';
import Loader from '../components/Loader.jsx';
import { TableSkeleton } from '../components/Skeleton.jsx';

const AdminUsers = () => {
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      const { data } = await axios.get('/api/users', config);
      setUsers(data);
    } catch (err) {
      setError(err.response?.data.message || err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchUsers();
  }, [userInfo, navigate]);

  const handleDelete = async (id) => {
    if (id === userInfo._id) {
      alert('You cannot delete yourself!');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      await axios.delete(`/api/users/${id}`, config);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data.message || err.message || 'Failed to delete user');
    }
  };

  const toggleAdminRole = async (user) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Are you sure you want to change role of "${user.name}" to ${nextRole}?`)) return;

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.put(`/api/users/${user._id}`, { role: nextRole }, config);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data.message || err.message || 'Failed to update user role');
    }
  };

  return (
    <div className="container animate-fade-in">
      <h1 style={{ marginBottom: '2rem' }}>User Management</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <TableSkeleton />
      ) : users.length === 0 ? (
        <div className="alert alert-info">No users found.</div>
      ) : (
        <div className="table-container animate-slide-up">
          <table className="admin-table">
            <thead>
              <tr>
                <th>USER ID</th>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>ADMIN</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>
                    {user._id.substring(0, 10).toUpperCase()}...
                  </td>
                  <td style={{ fontWeight: 600 }}>{user.name}</td>
                  <td>
                    <a href={`mailto:${user.email}`} style={{ textDecoration: 'underline' }}>{user.email}</a>
                  </td>
                  <td>
                    {user.role === 'admin' ? (
                      <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <FaCheck /> Admin
                      </span>
                    ) : (
                      <span className="badge badge-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <FaTimes /> Customer
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.4rem' }}
                        onClick={() => toggleAdminRole(user)}
                        title="Toggle Admin/User Role"
                        disabled={user._id === userInfo._id}
                      >
                        <FaUserEdit />
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.4rem', color: 'var(--danger-color)' }}
                        onClick={() => handleDelete(user._id)}
                        title="Delete User"
                        disabled={user._id === userInfo._id}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
