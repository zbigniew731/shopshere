import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import CheckoutSteps from '../components/CheckoutSteps.jsx';
import Loader from '../components/Loader.jsx';
import axios from 'axios';
import { orderCreateRequest, orderCreateSuccess, orderCreateFail, orderCreateReset } from '../store/slices/orderSlice.js';
import { clearCartItems } from '../store/slices/cartSlice.js';

const PlaceOrder = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const { cartItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice, taxPrice, totalPrice } = cart;
  const { userInfo } = useSelector((state) => state.auth);

  const { order, success, error, loading } = useSelector((state) => state.orders.orderCreate);

  useEffect(() => {
    if (!shippingAddress.address) {
      navigate('/shipping');
    } else if (!paymentMethod) {
      navigate('/payment');
    }
  }, [shippingAddress, paymentMethod, navigate]);

  useEffect(() => {
    if (success && order) {
      navigate(`/order/${order._id}`);
      dispatch(orderCreateReset());
    }
  }, [success, order, navigate, dispatch]);

  const handlePlaceOrder = async () => {
    dispatch(orderCreateRequest());
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.post(
        '/api/orders',
        {
          orderItems: cartItems,
          shippingAddress,
          paymentMethod,
        },
        config
      );

      dispatch(orderCreateSuccess(data));
      dispatch(clearCartItems());
    } catch (err) {
      dispatch(
        orderCreateFail(
          err.response?.data.message || err.message || 'Failed to place order'
        )
      );
    }
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <CheckoutSteps step1 step2 step3 step4 />
      </div>

      <div className="cart-layout" style={{ marginTop: '2rem' }}>
        {/* Left column: summaries */}
        <div className="cart-items animate-slide-up">
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Shipping</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              <strong>Address: </strong>
              {shippingAddress.address}, {shippingAddress.city}, {shippingAddress.postalCode}, {shippingAddress.country}
            </p>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />

          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Payment Method</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              <strong>Method: </strong>
              {paymentMethod}
            </p>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />

          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Order Items</h2>
            {cartItems.length === 0 ? (
              <div className="alert alert-info">Your cart is empty</div>
            ) : (
              <div>
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.75rem 0',
                      borderBottom: index === cartItems.length - 1 ? 'none' : '1px solid var(--border-color)',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px' }}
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
            )}
          </div>
        </div>

        {/* Right column: pricing & submit */}
        <div className="summary-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Price Details</h2>
          <div className="summary-row">
            <span>Items Subtotal:</span>
            <span>${itemsPrice}</span>
          </div>
          <div className="summary-row">
            <span>Shipping Fee:</span>
            <span>{Number(shippingPrice) === 0 ? 'Free' : `$${shippingPrice}`}</span>
          </div>
          <div className="summary-row">
            <span>Estimated Tax:</span>
            <span>${taxPrice}</span>
          </div>
          <div className="summary-row total">
            <span>Grand Total:</span>
            <span>${totalPrice}</span>
          </div>

          {error && <div className="alert alert-danger" style={{ marginTop: '1.25rem' }}>{error}</div>}
          {loading && <Loader />}

          <button
            className="btn btn-primary btn-block"
            style={{ marginTop: '1.5rem' }}
            disabled={cartItems.length === 0 || loading}
            onClick={handlePlaceOrder}
          >
            Create Order
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;
