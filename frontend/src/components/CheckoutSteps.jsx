import React from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';

const CheckoutSteps = ({ step1, step2, step3, step4 }) => {
  return (
    <div className="checkout-steps animate-fade-in">
      <div>
        {step1 ? (
          <Link to="/login" className="active active-line">Sign In</Link>
        ) : (
          <span disabled>Sign In</span>
        )}
      </div>

      <FaChevronRight style={{ alignSelf: 'center', fontSize: '0.8rem' }} />

      <div>
        {step2 ? (
          <Link to="/shipping" className="active active-line">Shipping</Link>
        ) : (
          <span disabled>Shipping</span>
        )}
      </div>

      <FaChevronRight style={{ alignSelf: 'center', fontSize: '0.8rem' }} />

      <div>
        {step3 ? (
          <Link to="/payment" className="active active-line">Payment</Link>
        ) : (
          <span disabled>Payment</span>
        )}
      </div>

      <FaChevronRight style={{ alignSelf: 'center', fontSize: '0.8rem' }} />

      <div>
        {step4 ? (
          <Link to="/placeorder" className="active active-line">Place Order</Link>
        ) : (
          <span disabled>Place Order</span>
        )}
      </div>
    </div>
  );
};

export default CheckoutSteps;
