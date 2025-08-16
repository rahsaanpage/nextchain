import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { toast } from 'react-toastify';

const ParticipantRegistration = () => {
  const { web3, accounts, connected } = useWeb3();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    role: 'Producer',
    organization: '',
    location: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);

  const roles = [
    'Producer',
    'Manufacturer',
    'Distributor',
    'Retailer',
    'Quality Inspector',
    'Logistics Provider',
    'Regulatory Authority'
  ];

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

    if (!formData.name || !formData.role) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Here you would interact with your smart contract
      // For demo purposes, we'll simulate the process
      
      console.log('Registering participant with data:', formData);
      
      // Simulate blockchain transaction delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Participant registered successfully!');
      
      // Reset form
      setFormData({
        name: '',
        role: 'Producer',
        organization: '',
        location: '',
        email: ''
      });
      
      // Navigate to dashboard
      navigate('/');
      
    } catch (error) {
      console.error('Error registering participant:', error);
      toast.error('Failed to register participant');
    }
    setLoading(false);
  };

  if (!connected) {
    return (
      <div className="card text-center">
        <h2>Participant Registration</h2>
        <p className="mb-3">Please connect your wallet to register as a supply chain participant.</p>
        <p className="text-muted">
          Registration allows you to create products, update tracking information, and participate in the supply chain ecosystem.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Register as Supply Chain Participant</h2>
        <p className="text-muted">
          Join the NextChain ecosystem as a verified participant to create and manage products in the supply chain
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name" className="form-label">
            Full Name / Business Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            className="form-input"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter your name or business name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="role" className="form-label">
            Role in Supply Chain *
          </label>
          <select
            id="role"
            name="role"
            className="form-input"
            value={formData.role}
            onChange={handleInputChange}
            required
          >
            {roles.map(role => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="organization" className="form-label">
            Organization / Company
          </label>
          <input
            type="text"
            id="organization"
            name="organization"
            className="form-input"
            value={formData.organization}
            onChange={handleInputChange}
            placeholder="Enter your organization name (optional)"
          />
        </div>

        <div className="form-group">
          <label htmlFor="location" className="form-label">
            Location / Address
          </label>
          <input
            type="text"
            id="location"
            name="location"
            className="form-input"
            value={formData.location}
            onChange={handleInputChange}
            placeholder="Enter your location or business address"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email" className="form-label">
            Contact Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-input"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your contact email"
          />
        </div>

        <div className="form-group">
          <div style={{ 
            background: '#f8f9fa', 
            padding: '1rem', 
            borderRadius: '8px',
            border: '1px solid #dee2e6'
          }}>
            <h4 style={{ marginBottom: '0.5rem', color: '#495057' }}>Wallet Information</h4>
            <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: '#6c757d' }}>
              <strong>Your Wallet Address:</strong> {accounts[0]}
            </p>
            <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: '#6c757d' }}>
              <strong>Network:</strong> Ganache Local Network
            </p>
            <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: '#6c757d' }}>
              This address will be permanently associated with your participant account.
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
                Registering...
              </>
            ) : (
              'Register Participant'
            )}
          </button>
        </div>
      </form>

      <div className="mt-2" style={{ 
        background: '#e8f5e8', 
        padding: '1rem', 
        borderRadius: '8px',
        border: '1px solid #c3e6cb'
      }}>
        <h4 style={{ marginBottom: '0.5rem', color: '#155724', fontSize: '1rem' }}>
          Benefits of Registration
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: '#155724', fontSize: '0.9rem' }}>
          <li>Create and register new products in the supply chain</li>
          <li>Update product locations and status</li>
          <li>Perform quality checks and inspections</li>
          <li>Build reputation through verified transactions</li>
          <li>Access detailed supply chain analytics</li>
        </ul>
      </div>
    </div>
  );
};

export default ParticipantRegistration;