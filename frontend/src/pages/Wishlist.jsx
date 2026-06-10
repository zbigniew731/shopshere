import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { FaHeart, FaArrowLeft } from 'react-icons/fa';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import { wishlistRequest, wishlistSuccess, wishlistFail } from '../store/slices/productSlice.js';

const Wishlist = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { items: wishlistItems, loading, error } = useSelector((state) => state.products.wishlist);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login?redirect=/wishlist');
      return;
    }

    const fetchWishlist = async () => {
      dispatch(wishlistRequest());
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const { data } = await axios.get('/api/users/wishlist', config);
        dispatch(wishlistSuccess(data));
      } catch (err) {
        dispatch(
          wishlistFail(
            err.response?.data.message || err.message || 'Failed to load wishlist'
          )
        );
      }
    };

    fetchWishlist();
  }, [userInfo, navigate]);

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <FaHeart style={{ color: 'var(--danger-color)', fontSize: '1.75rem' }} />
        <h1>My Wishlist</h1>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : wishlistItems.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '3rem 1.5rem',
            background: 'var(--card-bg)',
            border: 'var(--card-border)',
            borderRadius: '16px',
          }}
          className="animate-slide-up"
        >
          <FaHeart style={{ fontSize: '3.5rem', color: 'var(--text-tertiary)', marginBottom: '1rem' }} />
          <h3>Your wishlist is empty</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Tap the heart icon on any product to save it here.
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="animate-slide-up">
          <div className="products-grid">
            {wishlistItems.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          <div style={{ marginTop: '3rem' }}>
            <Link to="/" className="nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaArrowLeft /> Back to Shop
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
