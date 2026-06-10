import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import CheckoutSteps from '../components/CheckoutSteps.jsx';
import { savePaymentMethod } from '../store/slices/cartSlice.js';
import { FaCreditCard } from 'react-icons/fa';

const Payment = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const { shippingAddress } = cart;

  useEffect(() => {
    if (!shippingAddress.address) {
      navigate('/shipping');
    }
  }, [shippingAddress, navigate]);

  const [paymentMethod, setPaymentMethodLocal] = useState('Stripe');

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(paymentMethod));
    navigate('/placeorder');
  };

  return (
    <div className="container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '1rem' }}>
      <CheckoutSteps step1 step2 step3 />

      <div
        style={{
          background: 'var(--card-bg)',
          border: 'var(--card-border)',
          borderRadius: '20px',
          padding: '2.5rem',
          maxWidth: '500px',
          width: '100%',
          boxShadow: 'var(--shadow-md)',
          backdropFilter: 'var(--backdrop-blur)',
          marginTop: '1.5rem',
        }}
        className="animate-slide-up"
      >
        <h1 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Payment Method</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" style={{ marginBottom: '1rem' }}>Select Method</label>
            
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                background: 'var(--bg-primary)',
                border: '1px solid var(--primary-color)',
                borderRadius: '12px',
                cursor: 'pointer',
              }}
              onClick={() => setPaymentMethodLocal('Stripe')}
            >
              <input
                type="radio"
                id="Stripe"
                name="paymentMethod"
                value="Stripe"
                checked={paymentMethod === 'Stripe'}
                onChange={(e) => setPaymentMethodLocal(e.target.value)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--primary-color)' }}
              />
              <label htmlFor="Stripe" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, cursor: 'pointer' }}>
                <FaCreditCard style={{ color: 'var(--primary-color)' }} /> Credit Card (Stripe)
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '2rem' }}>
            Continue to Place Order
          </button>
        </form>
      </div>
    </div>
  );
};

export default Payment;
