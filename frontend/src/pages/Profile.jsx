import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { FaUser, FaLock, FaHistory, FaCheck, FaTimes, FaExternalLinkAlt } from 'react-icons/fa';
import { setCredentials } from '../store/slices/authSlice.js';
import { myOrdersRequest, myOrdersSuccess, myOrdersFail } from '../store/slices/orderSlice.js';
import Loader from '../components/Loader.jsx';

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { orders, loading: loadingOrders, error: errorOrders } = useSelector(
    (state) => state.orders.myOrders
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [successUpdate, setSuccessUpdate] = useState(false);
  const [errorUpdate, setErrorUpdate] = useState('');

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    setName(userInfo.name);
    setEmail(userInfo.email);

    const fetchMyOrders = async () => {
      dispatch(myOrdersRequest());
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const { data } = await axios.get('/api/orders/myorders', config);
        dispatch(myOrdersSuccess(data));
      } catch (err) {
        dispatch(
          myOrdersFail(
            err.response?.data.message || err.message || 'Failed to load order history'
          )
        );
      }
    };

    fetchMyOrders();
  }, [userInfo, navigate, successUpdate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorUpdate('');
    setSuccessUpdate(false);

    if (password && password !== confirmPassword) {
      setErrorUpdate('Passwords do not match');
      return;
    }

    setLoadingUpdate(true);
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.put(
        '/api/users/profile',
        { name, email, password },
        config
      );

      dispatch(setCredentials(data));
      setSuccessUpdate(true);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorUpdate(
        err.response?.data.message || err.message || 'Failed to update profile'
      );
    } finally {
      setLoadingUpdate(false);
    }
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '3rem', marginTop: '2rem' }}>
        
        {/* Left Side: Update profile form */}
        <div
          style={{
            background: 'var(--card-bg)',
            border: 'var(--card-border)',
            borderRadius: '20px',
            padding: '2rem',
            height: 'fit-content',
          }}
          className="animate-slide-up"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <FaUser style={{ color: 'var(--primary-color)', fontSize: '1.5rem' }} />
            <h2>User Profile</h2>
          </div>

          {successUpdate && <div className="alert alert-success">Profile updated successfully!</div>}
          {errorUpdate && <div className="alert alert-danger">{errorUpdate}</div>}
          {loadingUpdate && <Loader />}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              <FaLock /> <span>Change Password (Optional)</span>
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Leave blank to keep current"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Leave blank to keep current"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loadingUpdate}>
              Update Profile
            </button>
          </form>
        </div>

        {/* Right Side: Order history */}
        <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <FaHistory style={{ color: 'var(--primary-color)', fontSize: '1.5rem' }} />
            <h2>Order History</h2>
          </div>

          {loadingOrders ? (
            <Loader />
          ) : errorOrders ? (
            <div className="alert alert-danger">{errorOrders}</div>
          ) : orders.length === 0 ? (
            <div className="alert alert-info">You haven't placed any orders yet.</div>
          ) : (
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>DATE</th>
                    <th>TOTAL</th>
                    <th>PAID</th>
                    <th>DELIVERED</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>
                        {order._id.substring(0, 10).toUpperCase()}...
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontFamily: 'var(--font-secondary)', fontWeight: 700 }}>
                        ${order.totalPrice.toFixed(2)}
                      </td>
                      <td>
                        {order.isPaid ? (
                          <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <FaCheck /> Paid
                          </span>
                        ) : (
                          <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <FaTimes /> Unpaid
                          </span>
                        )}
                      </td>
                      <td>
                        {order.isDelivered ? (
                          <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <FaCheck /> {new Date(order.deliveredAt).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <FaTimes /> Processing
                          </span>
                        )}
                      </td>
                      <td>
                        <Link to={`/order/${order._id}`} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          Details <FaExternalLinkAlt style={{ fontSize: '0.75rem' }} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
