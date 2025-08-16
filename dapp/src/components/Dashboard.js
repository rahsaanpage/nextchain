import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { web3, accounts, connected } = useWeb3();
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    verifiedProducts: 0,
    myProducts: 0
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (connected && web3 && accounts.length > 0) {
      loadDashboardData();
    }
  }, [connected, web3, accounts]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // This would typically load data from your smart contracts
      // For demo purposes, using mock data
      setStats({
        totalProducts: 25,
        activeProducts: 18,
        verifiedProducts: 12,
        myProducts: 3
      });

      setRecentProducts([
        {
          id: 1,
          name: "Organic Coffee Beans",
          state: "Verified",
          lastUpdated: new Date().toLocaleDateString(),
          currentOwner: accounts[0]
        },
        {
          id: 2,
          name: "Premium Chocolate",
          state: "In Transit",
          lastUpdated: new Date().toLocaleDateString(),
          currentOwner: "0x742d35C...8EaF"
        },
        {
          id: 3,
          name: "Raw Cotton",
          state: "Created",
          lastUpdated: new Date().toLocaleDateString(),
          currentOwner: accounts[0]
        }
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    }
    setLoading(false);
  };

  const getStatusClass = (state) => {
    switch (state.toLowerCase()) {
      case 'created': return 'status-created';
      case 'in transit': return 'status-intransit';
      case 'delivered': return 'status-delivered';
      case 'verified': return 'status-verified';
      default: return 'status-created';
    }
  };

  if (!connected) {
    return (
      <div className="card text-center">
        <h2>Welcome to NextChain</h2>
        <p className="mb-3">Connect your wallet to access the supply chain management system.</p>
        <p className="text-muted">
          NextChain provides transparency and traceability for supply chain management using blockchain technology.
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Supply Chain Dashboard</h2>
          <p className="text-muted">Monitor and manage your supply chain operations</p>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">{stats.totalProducts}</div>
                <div className="stat-label">Total Products</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.activeProducts}</div>
                <div className="stat-label">Active Products</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.verifiedProducts}</div>
                <div className="stat-label">Verified Products</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.myProducts}</div>
                <div className="stat-label">My Products</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="card-title">Quick Actions</h3>
              <div className="d-flex" style={{ gap: '1rem', flexWrap: 'wrap' }}>
                <Link to="/create-product" className="btn btn-primary">
                  Create New Product
                </Link>
                <Link to="/track" className="btn btn-secondary">
                  Track Product
                </Link>
                <Link to="/register" className="btn btn-secondary">
                  Register as Participant
                </Link>
              </div>
            </div>

            {/* Recent Products */}
            <div className="card">
              <h3 className="card-title">Recent Products</h3>
              {recentProducts.length > 0 ? (
                <div className="product-grid">
                  {recentProducts.map(product => (
                    <div key={product.id} className="product-card">
                      <div className="product-header">
                        <div>
                          <div className="product-name">{product.name}</div>
                          <div className="product-id">ID: #{product.id}</div>
                        </div>
                        <span className={`product-status ${getStatusClass(product.state)}`}>
                          {product.state}
                        </span>
                      </div>
                      <div className="product-details">
                        <p className="text-muted mb-1">
                          <strong>Owner:</strong> {product.currentOwner === accounts[0] ? 'You' : product.currentOwner}
                        </p>
                        <p className="text-muted mb-2">
                          <strong>Last Updated:</strong> {product.lastUpdated}
                        </p>
                        <Link 
                          to={`/track/${product.id}`} 
                          className="btn btn-secondary"
                          style={{ width: '100%' }}
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center">No products found. Create your first product to get started.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;