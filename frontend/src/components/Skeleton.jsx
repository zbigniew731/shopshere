import React from 'react';

const ProductSkeleton = () => {
  return (
    <div className="product-card">
      <div className="card-img-wrapper skeleton skeleton-image"></div>
      <div className="card-content">
        <div className="skeleton skeleton-text" style={{ width: '40%', height: '0.75rem' }}></div>
        <div className="skeleton skeleton-text title"></div>
        <div className="skeleton skeleton-text" style={{ width: '60%', height: '1rem' }}></div>
        <div className="card-footer" style={{ marginTop: 'auto' }}>
          <div className="skeleton skeleton-text price"></div>
          <div className="skeleton" style={{ width: '50px', height: '30px', borderRadius: '6px' }}></div>
        </div>
      </div>
    </div>
  );
};

const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="table-container">
      <div style={{ padding: '1rem' }}>
        {Array(rows).fill(0).map((_, i) => (
          <div
            key={i}
            className="skeleton"
            style={{
              height: '2rem',
              marginBottom: '1rem',
              width: '100%',
              borderRadius: '4px',
            }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export { ProductSkeleton, TableSkeleton };
