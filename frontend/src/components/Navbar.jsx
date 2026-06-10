import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FaShoppingCart,
  FaSearch,
  FaHeart,
  FaUser,
  FaMoon,
  FaSun,
  FaSignOutAlt,
  FaChartLine,
} from 'react-icons/fa';
import { logout } from '../store/slices/authSlice.js';
import { toggleTheme } from '../store/slices/themeSlice.js';
import { clearCartItems } from '../store/slices/cartSlice.js';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);
  const { theme } = useSelector((state) => state.theme);

  const cartQty = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/?keyword=${keyword.trim()}`);
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCartItems());
    setShowDropdown(false);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <Link to="/" className="nav-logo">
          <span>🌌</span> ShopSphere
        </Link>

        <form onSubmit={handleSearchSubmit} className="nav-search">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </form>

        <div className="nav-links">
          <button
            className="theme-toggle"
            onClick={() => dispatch(toggleTheme())}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <FaMoon /> : <FaSun style={{ color: '#fbbf24' }} />}
          </button>

          <Link to="/wishlist" className="nav-link" title="Wishlist">
            <FaHeart />
            <span className="nav-text-desktop">Wishlist</span>
          </Link>

          <Link to="/cart" className="nav-link" title="Shopping Cart">
            <div className="cart-icon-wrapper">
              <FaShoppingCart />
              {cartQty > 0 && <span className="cart-badge">{cartQty}</span>}
            </div>
            <span className="nav-text-desktop">Cart</span>
          </Link>

          {userInfo ? (
            <div style={{ position: 'relative' }}>
              <button
                className="nav-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <FaUser />
                <span>{userInfo.name.split(' ')[0]}</span>
              </button>

              {showDropdown && (
                <div
                  className="modal-content animate-fade-in"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    marginTop: '0.5rem',
                    width: '200px',
                    padding: '0.75rem',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 10,
                  }}
                  onMouseLeave={() => setShowDropdown(false)}
                >
                  <Link
                    to="/profile"
                    className="category-item"
                    style={{ padding: '0.5rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    onClick={() => setShowDropdown(false)}
                  >
                    <FaUser /> Profile
                  </Link>

                  {userInfo.role === 'admin' && (
                    <Link
                      to="/admin/dashboard"
                      className="category-item"
                      style={{ padding: '0.5rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      onClick={() => setShowDropdown(false)}
                    >
                      <FaChartLine /> Admin Panel
                    </Link>
                  )}

                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />

                  <button
                    onClick={handleLogout}
                    className="category-item"
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      padding: '0.5rem 0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: 'var(--danger-color)',
                      cursor: 'pointer',
                    }}
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary btn-sm" style={{ padding: '0.4rem 1rem' }}>
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
