import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { toast } from 'react-toastify';

const ProductTracker = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { web3, accounts, connected } = useWeb3();
  
  const [searchId, setSearchId] = useState(productId || '');
  const [productData, setProductData] = useState(null);
  const [trackingHistory, setTrackingHistory] = useState([]);
  const [qualityChecks, setQualityChecks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (productId) {
      loadProductData(productId);
    }
  }, [productId]);

  const loadProductData = async (id) => {
    setLoading(true);
    try {
      // Mock data for demonstration
      const mockProduct = {
        id: id,
        name: "Organic Coffee Beans",
        description: "Premium organic coffee beans from Colombian highlands",
        creator: "0x1234567890123456789012345678901234567890",
        currentOwner: accounts[0] || "0x1234567890123456789012345678901234567890",
        state: "Verified",
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        lastUpdated: new Date().toLocaleDateString()
      };

      const mockHistory = [
        {
          timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          eventType: "Created",
          location: "Coffee Farm, Colombia",
          handler: "0x1234567890123456789012345678901234567890",
          notes: "Product created at origin"
        },
        {
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          eventType: "Quality Check",
          location: "Processing Plant, Colombia",
          handler: "0x2345678901234567890123456789012345678901",
          notes: "Quality inspection passed"
        },
        {
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          eventType: "Shipped",
          location: "Port of Cartagena, Colombia",
          handler: "0x3456789012345678901234567890123456789012",
          notes: "Shipped via container vessel"
        },
        {
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          eventType: "Delivered",
          location: "Distribution Center, USA",
          handler: "0x4567890123456789012345678901234567890123",
          notes: "Delivered to distribution center"
        }
      ];

      const mockQualityChecks = [
        {
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          inspector: "0x2345678901234567890123456789012345678901",
          passed: true,
          score: 95,
          notes: "Excellent quality, meets all organic standards"
        },
        {
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          inspector: "0x5678901234567890123456789012345678901234",
          passed: true,
          score: 92,
          notes: "Good condition after shipping"
        }
      ];

      setProductData(mockProduct);
      setTrackingHistory(mockHistory);
      setQualityChecks(mockQualityChecks);
      
    } catch (error) {
      console.error('Error loading product data:', error);
      toast.error('Failed to load product data');
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchId.trim()) {
      toast.error('Please enter a product ID');
      return;
    }
    navigate(`/track/${searchId}`);
  };

  const getStatusClass = (state) => {
    switch (state?.toLowerCase()) {
      case 'created': return 'status-created';
      case 'in transit': return 'status-intransit';
      case 'delivered': return 'status-delivered';
      case 'verified': return 'status-verified';
      default: return 'status-created';
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="dashboard">
      {/* Search Form */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Track Product</h2>
          <p className="text-muted">Enter a product ID to view its complete supply chain journey</p>
        </div>
        
        <form onSubmit={handleSearch}>
          <div className="d-flex" style={{ gap: '1rem' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Enter Product ID (e.g., 123)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary">
              Track Product
            </button>
          </div>
        </form>
      </div>

      {/* Product Information */}
      {loading ? (
        <div className="card">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading product information...</p>
          </div>
        </div>
      ) : productData ? (
        <>
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-between align-center">
                <div>
                  <h3 className="card-title">{productData.name}</h3>
                  <p className="text-muted">Product ID: #{productData.id}</p>
                </div>
                <span className={`product-status ${getStatusClass(productData.state)}`}>
                  {productData.state}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              <div>
                <h4>Product Details</h4>
                <p className="text-muted mb-1"><strong>Description:</strong> {productData.description}</p>
                <p className="text-muted mb-1"><strong>Creator:</strong> {formatAddress(productData.creator)}</p>
                <p className="text-muted mb-1"><strong>Current Owner:</strong> {formatAddress(productData.currentOwner)}</p>
              </div>
              <div>
                <h4>Timeline</h4>
                <p className="text-muted mb-1"><strong>Created:</strong> {productData.createdAt}</p>
                <p className="text-muted mb-1"><strong>Last Updated:</strong> {productData.lastUpdated}</p>
                <p className="text-muted mb-1"><strong>Total Events:</strong> {trackingHistory.length}</p>
              </div>
            </div>
          </div>

          {/* Quality Checks */}
          {qualityChecks.length > 0 && (
            <div className="card">
              <h3 className="card-title">Quality Checks</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {qualityChecks.map((check, index) => (
                  <div key={index} style={{
                    padding: '1rem',
                    border: `2px solid ${check.passed ? '#28a745' : '#dc3545'}`,
                    borderRadius: '8px',
                    background: check.passed ? '#f8fff8' : '#fff5f5'
                  }}>
                    <div className="d-flex justify-between align-center mb-1">
                      <strong style={{ color: check.passed ? '#28a745' : '#dc3545' }}>
                        {check.passed ? '✓ PASSED' : '✗ FAILED'}
                      </strong>
                      <span className="text-muted">Score: {check.score}/100</span>
                    </div>
                    <p className="text-muted mb-1">
                      <strong>Inspector:</strong> {formatAddress(check.inspector)}
                    </p>
                    <p className="text-muted mb-1">
                      <strong>Date:</strong> {check.timestamp.toLocaleDateString()}
                    </p>
                    <p className="text-muted mb-0">
                      <strong>Notes:</strong> {check.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tracking Timeline */}
          <div className="card">
            <h3 className="card-title">Supply Chain Journey</h3>
            <div className="timeline">
              {trackingHistory.map((event, index) => (
                <div key={index} className="timeline-item">
                  <div className="d-flex justify-between align-center mb-1">
                    <strong>{event.eventType}</strong>
                    <span className="text-muted">{event.timestamp.toLocaleDateString()}</span>
                  </div>
                  <p className="text-muted mb-1">
                    <strong>Location:</strong> {event.location}
                  </p>
                  <p className="text-muted mb-1">
                    <strong>Handler:</strong> {formatAddress(event.handler)}
                  </p>
                  {event.notes && (
                    <p className="text-muted mb-0">
                      <strong>Notes:</strong> {event.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          {connected && (
            <div className="card">
              <h3 className="card-title">Actions</h3>
              <div className="d-flex" style={{ gap: '1rem', flexWrap: 'wrap' }}>
                <button className="btn btn-secondary">
                  Add Location Update
                </button>
                <button className="btn btn-secondary">
                  Transfer Ownership
                </button>
                <button className="btn btn-warning">
                  Add Quality Check
                </button>
                <button className="btn btn-success">
                  Verify Product
                </button>
              </div>
            </div>
          )}
        </>
      ) : searchId && !loading ? (
        <div className="card text-center">
          <h3>Product Not Found</h3>
          <p className="text-muted">
            No product found with ID #{searchId}. Please check the ID and try again.
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default ProductTracker;