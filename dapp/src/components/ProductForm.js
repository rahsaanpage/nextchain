import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { toast } from 'react-toastify';

const ProductForm = () => {
  const { web3, accounts, connected } = useWeb3();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    initialLocation: ''
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!formData.name || !formData.description || !formData.initialLocation) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Here you would interact with your smart contract
      // For demo purposes, we'll simulate the process
      
      console.log('Creating product with data:', formData);
      
      // Simulate blockchain transaction delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock successful product creation
      const productId = Math.floor(Math.random() * 1000) + 1;
      
      toast.success(`Product created successfully! ID: #${productId}`);
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        initialLocation: ''
      });
      
      // Navigate to tracking page
      navigate(`/track/${productId}`);
      
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error('Failed to create product');
    }
    setLoading(false);
  };

  if (!connected) {
    return (
      <div className="card text-center">
        <h2>Create New Product</h2>
        <p className="mb-3">Please connect your wallet to create a new product.</p>
        <p className="text-muted">
          You need to be connected to the blockchain to register products in the supply chain.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Create New Product</h2>
        <p className="text-muted">
          Register a new product in the NextChain supply chain management system
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name" className="form-label">
            Product Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            className="form-input"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter product name (e.g., Organic Coffee Beans)"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            className="form-input form-textarea"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe the product, its origin, quality specifications, etc."
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="initialLocation" className="form-label">
            Initial Location *
          </label>
          <input
            type="text"
            id="initialLocation"
            name="initialLocation"
            className="form-input"
            value={formData.initialLocation}
            onChange={handleInputChange}
            placeholder="Enter the product's origin location (e.g., Farm ABC, Colombia)"
            required
          />
        </div>

        <div className="form-group">
          <div style={{ 
            background: '#f8f9fa', 
            padding: '1rem', 
            borderRadius: '8px',
            border: '1px solid #dee2e6'
          }}>
            <h4 style={{ marginBottom: '0.5rem', color: '#495057' }}>Transaction Details</h4>
            <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: '#6c757d' }}>
              <strong>Your Address:</strong> {accounts[0]}
            </p>
            <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: '#6c757d' }}>
              <strong>Network:</strong> Ganache Local Network
            </p>
            <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: '#6c757d' }}>
              <strong>Estimated Gas:</strong> ~200,000 gas units
            </p>
          </div>
        </div>

        <div className="d-flex justify-between">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/')}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ 
                  width: '16px', 
                  height: '16px', 
                  marginRight: '8px',
                  borderWidth: '2px'
                }}></span>
                Creating Product...
              </>
            ) : (
              'Create Product'
            )}
          </button>
        </div>
      </form>

      <div className="mt-2" style={{ 
        background: '#e3f2fd', 
        padding: '1rem', 
        borderRadius: '8px',
        border: '1px solid #bbdefb'
      }}>
        <h4 style={{ marginBottom: '0.5rem', color: '#1565c0', fontSize: '1rem' }}>
          What happens next?
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: '#1976d2', fontSize: '0.9rem' }}>
          <li>Your product will be registered on the blockchain</li>
          <li>A unique product ID will be generated</li>
          <li>You'll be able to track the product's journey</li>
          <li>Other participants can update its status and location</li>
        </ul>
      </div>
    </div>
  );
};

export default ProductForm;