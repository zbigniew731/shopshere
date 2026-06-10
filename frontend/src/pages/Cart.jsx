import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaTrash, FaShoppingCart, FaArrowLeft } from 'react-icons/fa';
import { addToCart, removeFromCart } from '../store/slices/cartSlice.js';

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartItems, totalPrice, itemsPrice, shippingPrice, taxPrice } = useSelector(
    (state) => state.cart
  );
  const { userInfo } = useSelector((state) => state.auth);

  const handleQtyChange = (product, item, qty) => {
    dispatch(
      addToCart({
        ...item,
        qty: Number(qty),
      })
    );
  };

  const handleRemoveItem = (id) => {
    dispatch(removeFromCart(id));
  };

  const handleCheckout = () => {
    if (!userInfo) {
      navigate('/login?redirect=/shipping');
    } else {
      navigate('/shipping');
    }
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <div className="container animate-fade-in">
      <h1 style={{ marginBottom: '2rem' }}>Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '3rem 1.5rem',
            background: 'var(--card-bg)',
            border: 'var(--card-border)',
            borderRadius: '16px',
          }}
        >
          <FaShoppingCart style={{ fontSize: '3.5rem', color: 'var(--text-tertiary)', marginBottom: '1rem' }} />
          <h3>Your cart is empty</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Cart items list */}
          <div className="cart-items animate-slide-up">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.product}>
                <img src={item.image} alt={item.name} />
                <div>
                  <Link
                    to={`/product/${item.product}`}
                    style={{ fontWeight: 700, fontSize: '1.05rem' }}
                    className="nav-link"
                  >
                    {item.name}
                  </Link>
                </div>
                <div style={{ fontWeight: 700, fontFamily: 'var(--font-secondary)' }}>
                  ${item.price.toFixed(2)}
                </div>
                <div>
                  <select
                    className="qty-select"
                    value={item.qty}
                    onChange={(e) => handleQtyChange(item.product, item, e.target.value)}
                  >
                    {[...Array(item.countInStock).keys()].map((x) => (
                      <option key={x + 1} value={x + 1}>
                        {x + 1}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ color: 'var(--danger-color)', padding: '0.5rem' }}
                    onClick={() => handleRemoveItem(item.product)}
                    title="Remove item"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}

            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/" className="nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaArrowLeft /> Continue Shopping
              </Link>
            </div>
          </div>

          {/* Cart summary */}
          <div className="summary-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Order Summary</h2>
            <div className="summary-row">
              <span>Items ({totalItems}):</span>
              <span>${itemsPrice}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span>
                {Number(shippingPrice) === 0 ? (
                  <span className="badge badge-success" style={{ textTransform: 'none' }}>
                    Free
                  </span>
                ) : (
                  `$${shippingPrice}`
                )}
              </span>
            </div>
            <div className="summary-row">
              <span>Tax (8.25%):</span>
              <span>${taxPrice}</span>
            </div>
            <div className="summary-row total">
              <span>Est. Total:</span>
              <span>${totalPrice}</span>
            </div>

            <button
              className="btn btn-primary btn-block"
              style={{ marginTop: '1.5rem' }}
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
