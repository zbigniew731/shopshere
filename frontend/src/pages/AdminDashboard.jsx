import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import {
  FaBoxOpen,
  FaShoppingCart,
  FaUsers,
  FaDollarSign,
  FaShoppingBag,
  FaUserCog,
  FaTasks,
  FaCheck,
  FaTimes,
  FaExternalLinkAlt,
} from 'react-icons/fa';
import Loader from '../components/Loader.jsx';
import { adminStatsRequest, adminStatsSuccess, adminStatsFail } from '../store/slices/orderSlice.js';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { stats, loading, error } = useSelector((state) => state.orders.adminStats);

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchStats = async () => {
      dispatch(adminStatsRequest());
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const { data } = await axios.get('/api/orders/stats', config);
        dispatch(adminStatsSuccess(data));
      } catch (err) {
        dispatch(
          adminStatsFail(
            err.response?.data.message || err.message || 'Failed to load admin analytics'
          )
        );
      }
    };

    fetchStats();
  }, [userInfo, navigate]);

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Admin Control Panel</h1>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/admin/products" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <FaBoxOpen /> Products
          </Link>
          <Link to="/admin/orders" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <FaShoppingBag /> Orders
          </Link>
          <Link to="/admin/users" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <FaUserCog /> Users
          </Link>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : stats ? (
        <>
          {/* Key Analytics Cards */}
          <div className="dashboard-grid animate-slide-up">
            <div className="analytics-card">
              <div className="analytics-icon blue">
                <FaDollarSign />
              </div>
              <div>
                <div className="analytics-value">${stats.summary.totalSales.toFixed(2)}</div>
                <div className="analytics-label">Total Revenue</div>
              </div>
            </div>

            <div className="analytics-card">
              <div className="analytics-icon green">
                <FaShoppingCart />
              </div>
              <div>
                <div className="analytics-value">{stats.summary.totalOrders}</div>
                <div className="analytics-label">Total Orders</div>
              </div>
            </div>

            <div className="analytics-card">
              <div className="analytics-icon orange">
                <FaBoxOpen />
              </div>
              <div>
                <div className="analytics-value">{stats.summary.totalProducts}</div>
                <div className="analytics-label">Total Products</div>
              </div>
            </div>

            <div className="analytics-card">
              <div className="analytics-icon pink">
                <FaUsers />
              </div>
              <div>
                <div className="analytics-value">{stats.summary.totalUsers}</div>
                <div className="analytics-label">Total Users</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem', marginTop: '2rem' }} className="animate-slide-up">
            
            {/* Sales Revenue History Chart */}
            <div className="chart-container">
              <h3 style={{ marginBottom: '1.5rem' }}>Revenue Graph (Monthly)</h3>
              <div>
                {stats.salesHistory.map((row) => {
                  // Find max revenue to compute percentage width
                  const maxRevenue = Math.max(...stats.salesHistory.map((s) => s.revenue), 1);
                  const barWidth = `${Math.max(5, (row.revenue / maxRevenue) * 100)}%`;

                  return (
                    <div className="chart-bar-row" key={row.month}>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{row.month}</span>
                      <div className="chart-bar-outer">
                        <div
                          className="chart-bar-inner"
                          style={{ width: barWidth, backgroundColor: 'var(--primary-color)' }}
                        ></div>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', textAlign: 'right' }}>
                        ${row.revenue > 0 ? row.revenue.toFixed(0) : '0'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Categories Distribution */}
            <div className="chart-container">
              <h3 style={{ marginBottom: '1.5rem' }}>Products Category Split</h3>
              <div>
                {stats.categoryStats.map((row) => {
                  const maxCount = Math.max(...stats.categoryStats.map((c) => c.count), 1);
                  const barWidth = `${(row.count / maxCount) * 100}%`;

                  return (
                    <div className="chart-bar-row" key={row.category}>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', width: '80px' }} title={row.category}>
                        {row.category}
                      </span>
                      <div className="chart-bar-outer">
                        <div
                          className="chart-bar-inner"
                          style={{ width: barWidth, backgroundColor: 'var(--accent-color)' }}
                        ></div>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', textAlign: 'right' }}>
                        {row.count} items
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Recent Orders table */}
          <div style={{ marginTop: '2.5rem' }} className="animate-slide-up">
            <h3 style={{ marginBottom: '1rem' }}>Latest Orders</h3>
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>DATE</th>
                    <th>GRAND TOTAL</th>
                    <th>PAID</th>
                    <th>DELIVERED</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.latestOrders.map((order) => (
                    <tr key={order._id}>
                      <td style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>
                        {order._id.substring(0, 10).toUpperCase()}...
                      </td>
                      <td>{order.user?.name || 'Deleted User'}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-secondary)' }}>
                        ${order.totalPrice.toFixed(2)}
                      </td>
                      <td>
                        {order.isPaid ? (
                          <span className="badge badge-success">
                            <FaCheck /> Paid
                          </span>
                        ) : (
                          <span className="badge badge-danger">
                            <FaTimes /> Unpaid
                          </span>
                        )}
                      </td>
                      <td>
                        {order.isDelivered ? (
                          <span className="badge badge-success">
                            <FaCheck /> Yes
                          </span>
                        ) : (
                          <span className="badge badge-warning">
                            <FaTimes /> No
                          </span>
                        )}
                      </td>
                      <td>
                        <Link to={`/order/${order._id}`} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          View <FaExternalLinkAlt style={{ fontSize: '0.75rem' }} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <Loader />
      )}
    </div>
  );
};

export default AdminDashboard;
