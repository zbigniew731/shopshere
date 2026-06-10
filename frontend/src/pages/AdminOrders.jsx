import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { FaCheck, FaTimes, FaExternalLinkAlt } from 'react-icons/fa';
import Loader from '../components/Loader.jsx';
import { TableSkeleton } from '../components/Skeleton.jsx';
import { allOrdersRequest, allOrdersSuccess, allOrdersFail } from '../store/slices/orderSlice.js';

const AdminOrders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { orders, loading, error } = useSelector((state) => state.orders.allOrders);

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      dispatch(allOrdersRequest());
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const { data } = await axios.get('/api/orders', config);
        dispatch(allOrdersSuccess(data));
      } catch (err) {
        dispatch(
          allOrdersFail(
            err.response?.data.message || err.message || 'Failed to load orders'
          )
        );
      }
    };

    fetchOrders();
  }, [userInfo, navigate]);

  return (
    <div className="container animate-fade-in">
      <h1 style={{ marginBottom: '2rem' }}>Order Management</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <TableSkeleton />
      ) : orders.length === 0 ? (
        <div className="alert alert-info">No orders found.</div>
      ) : (
        <div className="table-container animate-slide-up">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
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
                  <td>{order.user?.name || 'Deleted User'}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td style={{ fontFamily: 'var(--font-secondary)', fontWeight: 700 }}>
                    ${order.totalPrice.toFixed(2)}
                  </td>
                  <td>
                    {order.isPaid ? (
                      <span className="badge badge-success">
                        <FaCheck /> Paid on {new Date(order.paidAt).toLocaleDateString()}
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
                        <FaCheck /> Delivered {new Date(order.deliveredAt).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="badge badge-warning">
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
  );
};

export default AdminOrders;
