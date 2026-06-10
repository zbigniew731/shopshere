import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { FaCheck, FaTimes, FaCreditCard, FaShippingFast } from 'react-icons/fa';
import Loader from '../components/Loader.jsx';
import {
  orderDetailsRequest,
  orderDetailsSuccess,
  orderDetailsFail,
  orderDetailsReset,
  orderPayRequest,
  orderPaySuccess,
  orderPayFail,
  orderPayReset,
  orderDeliverRequest,
  orderDeliverSuccess,
  orderDeliverFail,
  orderDeliverReset,
} from '../store/slices/orderSlice.js';

// Stripe Elements
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Initialize Stripe (uses fallback test key if not set in process.env)
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51P1t234567890abcdefghijklmnopqrstuvwxyz'
);

// Inner form component for Stripe Card payments
const StripePaymentForm = ({ orderId, clientSecret, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setPaymentLoading(true);
    setErrorMessage('');

    try {
      // Check if clientSecret is dummy or real
      if (clientSecret.startsWith('dummy_')) {
        // Fallback for mock demo payments
        setTimeout(() => {
          onPaymentSuccess({
            id: 'mock_stripe_tx_' + Math.random().toString(36).substring(2),
            status: 'succeeded',
          });
          setPaymentLoading(false);
        }, 1500);
        return;
      }

      const cardElement = elements.getElement(CardElement);

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (result.error) {
        setErrorMessage(result.error.message);
        setPaymentLoading(false);
      } else if (result.paymentIntent.status === 'succeeded') {
        onPaymentSuccess(result.paymentIntent);
        setPaymentLoading(false);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Payment processing failed');
      setPaymentLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in">
      <div className="stripe-form-container">
        <CardElement
          options={{
            style: {
              base: {
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-primary)',
                fontSize: '16px',
                '::placeholder': {
                  color: 'var(--text-tertiary)',
                },
              },
              invalid: {
                color: 'var(--danger-color)',
              },
            },
          }}
        />
      </div>
      {errorMessage && (
        <div className="alert alert-danger" style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}>
          {errorMessage}
        </div>
      )}
      <button
        type="submit"
        className="btn btn-primary btn-block"
        style={{ marginTop: '1rem' }}
        disabled={!stripe || paymentLoading}
      >
        {paymentLoading ? 'Processing Secure Payment...' : 'Pay with Card'}
      </button>
    </form>
  );
};

const OrderDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state) => state.auth);
  const { order, loading, error } = useSelector((state) => state.orders.orderDetails);
  const { success: successPay, loading: loadingPay } = useSelector((state) => state.orders.orderPay);
  const { success: successDeliver, loading: loadingDeliver } = useSelector((state) => state.orders.orderDeliver);

  const [clientSecret, setClientSecret] = useState('');

  // Fetch order Details
  const fetchOrder = async () => {
    dispatch(orderDetailsRequest());
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(`/api/orders/${id}`, config);
      dispatch(orderDetailsSuccess(data));

      // Retrieve Stripe clientSecret if unpaid (or generate dummy if backend didn't supply one)
      if (!data.isPaid) {
        // In this mini-project, we generate payment intent when placing order and return it
        // We can fetch or generate/mock one here
        setClientSecret(data.paymentResult?.id?.startsWith('dummy_') ? data.paymentResult.id : 'dummy_cs_123');
      }
    } catch (err) {
      dispatch(
        orderDetailsFail(
          err.response?.data.message || err.message || 'Failed to fetch order details'
        )
      );
    }
  };

  useEffect(() => {
    fetchOrder();

    return () => {
      dispatch(orderDetailsReset());
      dispatch(orderPayReset());
      dispatch(orderDeliverReset());
    };
  }, [id, successPay, successDeliver]);

  // When stripe payment completes, notify backend
  const handlePaymentSuccess = async (paymentResult) => {
    dispatch(orderPayRequest());
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.put(
        `/api/orders/${id}/pay`,
        {
          id: paymentResult.id,
          status: paymentResult.status,
          update_time: new Date().toISOString(),
          email_address: userInfo.email,
        },
        config
      );

      dispatch(orderPaySuccess());
    } catch (err) {
      dispatch(
        orderPayFail(
          err.response?.data.message || err.message || 'Failed to record payment'
        )
      );
    }
  };

  // Immediate simulated payment trigger
  const handleSimulatedPayment = () => {
    handlePaymentSuccess({
      id: 'simulated_tx_' + Math.random().toString(36).substring(2),
      status: 'succeeded',
    });
  };

  const handleDeliver = async () => {
    dispatch(orderDeliverRequest());
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.put(`/api/orders/${id}/deliver`, {}, config);
      dispatch(orderDeliverSuccess());
    } catch (err) {
      dispatch(
        orderDeliverFail(
          err.response?.data.message || err.message || 'Failed to update delivery status'
        )
      );
    }
  };

  return loading ? (
    <Loader />
  ) : error ? (
    <div className="container">
      <div className="alert alert-danger">{error}</div>
    </div>
  ) : (
    <div className="container animate-fade-in">
      <h1 style={{ marginBottom: '1rem', fontSize: '1.75rem' }}>
        Order ID: <span style={{ fontFamily: 'monospace', fontSize: '1.5rem' }}>{order._id}</span>
      </h1>

      <div className="cart-layout">
        {/* Left Side: Order info */}
        <div className="cart-items animate-slide-up">
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Customer Profile</h2>
            <p><strong>Name: </strong> {order.user.name}</p>
            <p><strong>Email: </strong> <a href={`mailto:${order.user.email}`} style={{ textDecoration: 'underline' }}>{order.user.email}</a></p>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />

          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Shipping Address</h2>
            <p>
              <strong>Address: </strong>
              {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}
            </p>
            <div style={{ marginTop: '0.75rem' }}>
              {order.isDelivered ? (
                <div className="alert alert-success" style={{ margin: 0, padding: '0.5rem 1rem' }}>
                  <FaCheck /> Shipped on {new Date(order.deliveredAt).toLocaleString()}
                </div>
              ) : (
                <div className="alert alert-danger" style={{ margin: 0, padding: '0.5rem 1rem' }}>
                  <FaTimes /> Processing / Not Shipped
                </div>
              )}
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />

          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Payment Status</h2>
            <p><strong>Method: </strong> {order.paymentMethod}</p>
            <div style={{ marginTop: '0.75rem' }}>
              {order.isPaid ? (
                <div className="alert alert-success" style={{ margin: 0, padding: '0.5rem 1rem' }}>
                  <FaCheck /> Paid on {new Date(order.paidAt).toLocaleString()}
                </div>
              ) : (
                <div className="alert alert-danger" style={{ margin: 0, padding: '0.5rem 1rem' }}>
                  <FaTimes /> Pending Payment
                </div>
              )}
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />

          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Order Items</h2>
            <div>
              {order.orderItems.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.75rem 0',
                    borderBottom: index === order.orderItems.length - 1 ? 'none' : '1px solid var(--border-color)',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px' }}
                  />
                  <div style={{ flex: 1 }}>
                    <Link to={`/product/${item.product}`} className="nav-link" style={{ fontWeight: 600 }}>
                      {item.name}
                    </Link>
                  </div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-secondary)' }}>
                    {item.qty} x ${item.price.toFixed(2)} = ${(item.qty * item.price).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Payment inputs */}
        <div className="summary-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Order Totals</h2>
          <div className="summary-row">
            <span>Items Subtotal:</span>
            <span>${order.itemsPrice.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping Fee:</span>
            <span>${order.shippingPrice.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Estimated Tax:</span>
            <span>${order.taxPrice.toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Grand Total:</span>
            <span>${order.totalPrice.toFixed(2)}</span>
          </div>

          {/* Payment panel */}
          {!order.isPaid && (
            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaCreditCard style={{ color: 'var(--primary-color)' }} /> Complete Secure Payment
              </h3>
              
              <Elements stripe={stripePromise}>
                <StripePaymentForm
                  orderId={order._id}
                  clientSecret={clientSecret || 'dummy_secret'}
                  onPaymentSuccess={handlePaymentSuccess}
                />
              </Elements>

              <div style={{ textAlign: 'center', margin: '1rem 0', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
                — OR —
              </div>

              {loadingPay && <Loader />}
              <button
                className="btn btn-secondary btn-block"
                onClick={handleSimulatedPayment}
                disabled={loadingPay}
              >
                Simulate Demo Payment
              </button>
            </div>
          )}

          {/* Admin Deliever panel */}
          {userInfo && userInfo.role === 'admin' && order.isPaid && !order.isDelivered && (
            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaShippingFast style={{ color: 'var(--success-color)' }} /> Admin Dispatch Panel
              </h3>
              {loadingDeliver && <Loader />}
              <button
                className="btn btn-primary btn-block"
                onClick={handleDeliver}
                disabled={loadingDeliver}
              >
                Mark as Shipped / Delivered
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
