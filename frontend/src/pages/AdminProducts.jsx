import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FaTrash, FaEdit, FaPlus, FaTimes, FaImage } from 'react-icons/fa';
import Loader from '../components/Loader.jsx';
import { TableSkeleton } from '../components/Skeleton.jsx';

const AdminProducts = () => {
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Modal Edit state
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  
  // Form fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [category, setCategory] = useState('');
  const [countInStock, setCountInStock] = useState('');
  const [description, setDescription] = useState('');
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/products?pageSize=100'); // get all
      setProducts(data.products);
    } catch (err) {
      setError(err.response?.data.message || err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchProducts();
  }, [userInfo, navigate]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      await axios.delete(`/api/products/${id}`, config);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data.message || err.message || 'Failed to delete product');
    }
  };

  const openCreateModal = () => {
    setIsEditMode(false);
    setName('');
    setPrice('0');
    setImage('https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500');
    setCategory('Electronics');
    setCountInStock('10');
    setDescription('Product description details.');
    setModalError('');
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setIsEditMode(true);
    setSelectedProductId(product._id);
    setName(product.name);
    setPrice(product.price.toString());
    setImage(product.image);
    setCategory(product.category);
    setCountInStock(product.countInStock.toString());
    setDescription(product.description);
    setModalError('');
    setShowModal(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    const productPayload = {
      name,
      price: Number(price),
      image,
      category,
      countInStock: Number(countInStock),
      description,
    };

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      if (isEditMode) {
        await axios.put(`/api/products/${selectedProductId}`, productPayload, config);
      } else {
        await axios.post('/api/products', productPayload, config);
        // Wait, backend createProduct creates a dummy sample.
        // Let's modify: backend createProduct returns product. Then we update it immediately!
        // To be safe and clean, we call POST /api/products (which creates a sample).
        // Then we immediately PUT /api/products/:id with our payload!
        const { data: sampleProduct } = await axios.post('/api/products', {}, config);
        await axios.put(`/api/products/${sampleProduct._id}`, productPayload, config);
      }

      setShowModal(false);
      fetchProducts();
    } catch (err) {
      setModalError(err.response?.data.message || err.message || 'Product action failed');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Product Management</h1>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <FaPlus /> Add Product
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <TableSkeleton />
      ) : products.length === 0 ? (
        <div className="alert alert-info">No products found. Click Add Product to create one.</div>
      ) : (
        <div className="table-container animate-slide-up">
          <table className="admin-table">
            <thead>
              <tr>
                <th>IMAGE</th>
                <th>NAME</th>
                <th>PRICE</th>
                <th>CATEGORY</th>
                <th>STOCK</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
                    />
                  </td>
                  <td style={{ fontWeight: 600 }}>{product.name}</td>
                  <td style={{ fontFamily: 'var(--font-secondary)', fontWeight: 700 }}>
                    ${product.price.toFixed(2)}
                  </td>
                  <td>{product.category}</td>
                  <td>
                    {product.countInStock > 0 ? (
                      <span className="badge badge-success">{product.countInStock} In Stock</span>
                    ) : (
                      <span className="badge badge-danger">Out of Stock</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.4rem' }}
                        onClick={() => openEditModal(product)}
                        title="Edit Product"
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.4rem', color: 'var(--danger-color)' }}
                        onClick={() => handleDelete(product._id)}
                        title="Delete Product"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit/Create Modal Overlay */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div
            className="modal-content animate-slide-up"
            style={{ maxWidth: '600px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
              }}
            >
              <FaTimes />
            </button>

            <h2>{isEditMode ? 'Edit Product' : 'Create Product'}</h2>

            {modalError && <div className="alert alert-danger" style={{ marginTop: '1rem' }}>{modalError}</div>}
            {modalLoading && <Loader />}

            <form onSubmit={handleModalSubmit} style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Stock Count</label>
                  <input
                    type="number"
                    className="form-control"
                    value={countInStock}
                    onChange={(e) => setCountInStock(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows="4"
                  className="form-control"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={modalLoading}>
                {isEditMode ? 'Save Product Details' : 'Add Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
