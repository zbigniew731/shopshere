import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import Rating from './Rating.jsx';
import { addToCart } from '../store/slices/cartSlice.js';
import axios from 'axios';
import { wishlistRequest, wishlistSuccess, wishlistFail } from '../store/slices/productSlice.js';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { items: wishlistItems } = useSelector((state) => state.products.wishlist);

  const isWishlisted = wishlistItems.some((item) => item._id === product._id);

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    if (!userInfo) {
      navigate('/login?redirect=/');
      return;
    }

    dispatch(wishlistRequest());
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      if (isWishlisted) {
        const { data } = await axios.delete(`/api/users/wishlist/${product._id}`, config);
        dispatch(wishlistSuccess(data));
      } else {
        const { data } = await axios.post('/api/users/wishlist', { productId: product._id }, config);
        dispatch(wishlistSuccess(data));
      }
    } catch (error) {
      dispatch(wishlistFail(error.response?.data.message || error.message));
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        countInStock: product.countInStock,
        qty: 1,
      })
    );
  };

  return (
    <div className="product-card animate-fade-in">
      <Link to={`/product/${product._id}`}>
        <div className="card-img-wrapper">
          <img src={product.image} alt={product.name} loading="lazy" />
          <button
            className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
            onClick={handleWishlistToggle}
            title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            {isWishlisted ? <FaHeart /> : <FaRegHeart />}
          </button>
        </div>

        <div className="card-content">
          <span className="card-category">{product.category}</span>
          <h3 className="card-title" title={product.name}>
            {product.name}
          </h3>
          <Rating value={product.rating} text={`${product.numReviews} reviews`} />

          <div className="card-footer">
            <span className="card-price">${product.price.toFixed(2)}</span>
            {product.countInStock > 0 ? (
              <button
                className="btn btn-primary btn-sm"
                onClick={handleAddToCart}
                title="Add to Cart"
              >
                <FaShoppingCart /> Add
              </button>
            ) : (
              <span className="badge badge-danger">Out of Stock</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
