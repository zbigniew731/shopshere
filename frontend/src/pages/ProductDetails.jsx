import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { FaArrowLeft, FaShoppingCart } from 'react-icons/fa';
import Rating from '../components/Rating.jsx';
import Loader from '../components/Loader.jsx';
import {
  productDetailsRequest,
  productDetailsSuccess,
  productDetailsFail,
  productDetailsReset,
} from '../store/slices/productSlice.js';
import { addToCart } from '../store/slices/cartSlice.js';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const { product, loading, error } = useSelector(
    (state) => state.products.productDetails
  );

  const fetchProductDetails = async () => {
    dispatch(productDetailsRequest());
    try {
      const { data } = await axios.get(`/api/products/${id}`);
      dispatch(productDetailsSuccess(data));
    } catch (err) {
      dispatch(
        productDetailsFail(
          err.response?.data.message || err.message || 'Failed to load product details'
        )
      );
    }
  };

  useEffect(() => {
    fetchProductDetails();
    return () => {
      dispatch(productDetailsReset());
    };
  }, [id, reviewSuccess]);

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        countInStock: product.countInStock,
        qty: Number(qty),
      })
    );
    navigate('/cart');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess(false);

    if (!comment.trim()) {
      setReviewError('Please write a comment');
      return;
    }

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.post(`/api/products/${id}/reviews`, { rating, comment }, config);
      setReviewSuccess(true);
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(err.response?.data.message || err.message || 'Failed to post review');
    }
  };

  return (
    <div className="container animate-fade-in">
      <Link to="/" className="btn btn-secondary btn-sm" style={{ marginBottom: '2rem' }}>
        <FaArrowLeft /> Back to Shop
      </Link>

      {loading ? (
        <Loader />
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <>
          <div className="details-grid">
            <div className="details-image animate-fade-in">
              <img src={product.image} alt={product.name} />
            </div>

            <div className="details-info-card animate-slide-up">
              <span className="card-category" style={{ fontSize: '0.85rem' }}>
                {product.category}
              </span>
              <h1 className="details-title">{product.name}</h1>
              <Rating value={product.rating} text={`${product.numReviews} ratings`} />
              <div className="details-price">${product.price?.toFixed(2)}</div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                {product.description}
              </p>

              <div className="stock-status">
                <span style={{ fontWeight: 700 }}>Availability: </span>
                {product.countInStock > 0 ? (
                  <span className="badge badge-success">In Stock ({product.countInStock} available)</span>
                ) : (
                  <span className="badge badge-danger">Out of Stock</span>
                )}
              </div>

              {product.countInStock > 0 && (
                <>
                  <div className="details-qty">
                    <span style={{ fontWeight: 700 }}>Quantity: </span>
                    <select
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                      className="qty-select"
                    >
                      {[...Array(product.countInStock).keys()].map((x) => (
                        <option key={x + 1} value={x + 1}>
                          {x + 1}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button className="btn btn-primary btn-block" onClick={handleAddToCart}>
                    <FaShoppingCart /> Add to Cart
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <div style={{ marginTop: '4rem' }} className="animate-slide-up">
            <h2 style={{ marginBottom: '1.5rem' }}>Customer Reviews</h2>

            {product.reviews.length === 0 && (
              <div className="alert alert-info">No reviews yet. Be the first to review this product!</div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '3rem' }}>
              <div>
                {product.reviews.map((rev) => (
                  <div
                    key={rev._id}
                    style={{
                      background: 'var(--card-bg)',
                      border: 'var(--card-border)',
                      borderRadius: '12px',
                      padding: '1.25rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 700 }}>{rev.name}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <Rating value={rev.rating} />
                    <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>

              {/* Add Review Form */}
              <div>
                <div
                  style={{
                    background: 'var(--card-bg)',
                    border: 'var(--card-border)',
                    borderRadius: '12px',
                    padding: '1.5rem',
                  }}
                >
                  <h3>Write a Customer Review</h3>
                  {reviewSuccess && (
                    <div className="alert alert-success" style={{ marginTop: '1rem' }}>
                      Review submitted successfully!
                    </div>
                  )}
                  {reviewError && (
                    <div className="alert alert-danger" style={{ marginTop: '1rem' }}>
                      {reviewError}
                    </div>
                  )}

                  {userInfo ? (
                    <form onSubmit={handleReviewSubmit} style={{ marginTop: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Rating</label>
                        <select
                          className="form-control"
                          value={rating}
                          onChange={(e) => setRating(e.target.value)}
                        >
                          <option value="5">5 - Excellent</option>
                          <option value="4">4 - Very Good</option>
                          <option value="3">3 - Good</option>
                          <option value="2">2 - Fair</option>
                          <option value="1">1 - Poor</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Comment</label>
                        <textarea
                          rows="4"
                          className="form-control"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="What did you like or dislike about this product?"
                        ></textarea>
                      </div>

                      <button type="submit" className="btn btn-primary btn-block">
                        Submit Review
                      </button>
                    </form>
                  ) : (
                    <div className="alert alert-info" style={{ marginTop: '1rem' }}>
                      Please <Link to="/login" style={{ textDecoration: 'underline', fontWeight: 'bold' }}>sign in</Link> to write a review.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ProductDetails;
