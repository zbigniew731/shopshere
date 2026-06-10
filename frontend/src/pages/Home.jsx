import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import { ProductSkeleton } from '../components/Skeleton.jsx';
import {
  productListRequest,
  productListSuccess,
  productListFail,
} from '../store/slices/productSlice.js';

const Home = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state
  const keyword = searchParams.get('keyword') || '';
  const pageNumber = searchParams.get('pageNumber') || '1';
  const activeCategory = searchParams.get('category') || 'All';
  const sortBy = searchParams.get('sortBy') || 'newest';

  // Filters local state
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Extract from redux
  const { products, loading, error, page, pages, categories } = useSelector(
    (state) => state.products.productList
  );

  const fetchProducts = async () => {
    dispatch(productListRequest());
    try {
      let url = `/api/products?keyword=${keyword}&pageNumber=${pageNumber}&category=${activeCategory}&sortBy=${sortBy}`;
      if (minPrice) url += `&minPrice=${minPrice}`;
      if (maxPrice) url += `&maxPrice=${maxPrice}`;

      const { data } = await axios.get(url);
      dispatch(productListSuccess(data));
    } catch (err) {
      dispatch(
        productListFail(
          err.response?.data.message || err.message || 'Failed to load products'
        )
      );
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [keyword, pageNumber, activeCategory, sortBy]);

  const handleCategoryClick = (category) => {
    setSearchParams((prev) => {
      prev.set('category', category);
      prev.set('pageNumber', '1'); // reset to page 1 on filter change
      return prev;
    });
  };

  const handleSortChange = (e) => {
    const val = e.target.value;
    setSearchParams((prev) => {
      prev.set('sortBy', val);
      prev.set('pageNumber', '1');
      return prev;
    });
  };

  const handlePriceFilterSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handlePriceFilterClear = () => {
    setMinPrice('');
    setMaxPrice('');
    setSearchParams((prev) => {
      prev.delete('minPrice');
      prev.delete('maxPrice');
      prev.set('pageNumber', '1');
      return prev;
    });
  };

  const handlePageChange = (pageNum) => {
    setSearchParams((prev) => {
      prev.set('pageNumber', pageNum.toString());
      return prev;
    });
  };

  return (
    <div className="container animate-fade-in">
      <div className="shop-layout">
        {/* Filters Sidebar */}
        <aside className="filters-card">
          <div className="filter-section">
            <h3 className="filter-title">Categories</h3>
            <ul className="category-list">
              <li
                className={`category-item ${activeCategory === 'All' ? 'active' : ''}`}
                onClick={() => handleCategoryClick('All')}
              >
                All Products
              </li>
              {categories.map((cat) => (
                <li
                  key={cat}
                  className={`category-item ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat}
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-section">
            <h3 className="filter-title">Price Range</h3>
            <form onSubmit={handlePriceFilterSubmit}>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  className="form-control"
                  style={{ padding: '0.4rem' }}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Max"
                  className="form-control"
                  style={{ padding: '0.4rem' }}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                <button type="submit" className="btn btn-primary btn-sm btn-block">
                  Apply
                </button>
                {(minPrice || maxPrice) && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handlePriceFilterClear}
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="filter-section">
            <h3 className="filter-title">Sort By</h3>
            <select
              className="form-control"
              value={sortBy}
              onChange={handleSortChange}
              style={{ padding: '0.5rem' }}
            >
              <option value="newest">Newest Arrivals</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="ratingDesc">Top Rated</option>
            </select>
          </div>
        </aside>

        {/* Products Display Area */}
        <main>
          {keyword && (
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Search Results for "{keyword}"</h2>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setSearchParams({})}
              >
                Clear Search
              </button>
            </div>
          )}

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div className="products-grid">
              {Array(6)
                .fill(0)
                .map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
            </div>
          ) : products.length === 0 ? (
            <div className="alert alert-info">No products found matching the criteria.</div>
          ) : (
            <>
              <div className="products-grid">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '3rem' }}>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((x) => (
                    <button
                      key={x}
                      className={`btn ${x === page ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                      onClick={() => handlePageChange(x)}
                      style={{ minWidth: '35px' }}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;
