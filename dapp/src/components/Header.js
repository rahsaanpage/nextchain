import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';

const Header = () => {
  const { accounts, connected, connectWallet, walletType } = useWeb3();
  const [showWalletOptions, setShowWalletOptions] = useState(false);

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo">
          NextChain
        </Link>
        
        <nav>
          <ul className="nav-links">
            <li><Link to="/">Dashboard</Link></li>
            <li><Link to="/register">Register</Link></li>
            <li><Link to="/create-product">Create Product</Link></li>
            <li><Link to="/track">Track Product</Link></li>
          </ul>
        </nav>
        
        <div className="wallet-section">
          {connected ? (
            <div className="wallet-info">
              <div className="wallet-details">
                <span className="wallet-type">{walletType}</span>
                <span className="wallet-address">
                  {accounts[0] ? `${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}` : 'No Account'}
                </span>
              </div>
              <div className="status-indicator connected"></div>
            </div>
          ) : (
            <div className="wallet-connect">
              <button 
                className="btn btn-primary" 
                onClick={() => setShowWalletOptions(!showWalletOptions)}
              >
                Connect Wallet
              </button>
              
              {showWalletOptions && (
                <div className="wallet-options">
                  <button 
                    className="wallet-option"
                    onClick={() => {
                      connectWallet('auto');
                      setShowWalletOptions(false);
                    }}
                  >
                    <span>🔗</span>
                    Auto Connect (Ganache)
                  </button>
                  
                  {window.ethereum && window.ethereum.isMetaMask && (
                    <button 
                      className="wallet-option"
                      onClick={() => {
                        connectWallet('metamask');
                        setShowWalletOptions(false);
                      }}
                    >
                      <span>🦊</span>
                      MetaMask
                    </button>
                  )}
                  
                  {window.ethereum && window.ethereum.isCoinbaseWallet && (
                    <button 
                      className="wallet-option"
                      onClick={() => {
                        connectWallet('coinbase');
                        setShowWalletOptions(false);
                      }}
                    >
                      <span>🔵</span>
                      Coinbase Wallet
                    </button>
                  )}
                  
                  <button 
                    className="wallet-option"
                    onClick={() => {
                      connectWallet('auto');
                      setShowWalletOptions(false);
                    }}
                  >
                    <span>⚡</span>
                    Local Development
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <style jsx>{`
        .wallet-section {
          display: flex;
          align-items: center;
          gap: 1rem;
          position: relative;
        }
        
        .wallet-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 8px 16px;
          background: rgba(102, 126, 234, 0.1);
          border-radius: 20px;
          border: 1px solid rgba(102, 126, 234, 0.2);
        }
        
        .wallet-details {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        
        .wallet-type {
          font-size: 0.7rem;
          color: #667eea;
          font-weight: 500;
          opacity: 0.8;
        }
        
        .wallet-address {
          font-family: monospace;
          font-size: 0.9rem;
          color: #667eea;
          font-weight: 600;
        }
        
        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #28a745;
        }
        
        .status-indicator.connected {
          animation: pulse 2s infinite;
        }
        
        .wallet-connect {
          position: relative;
        }
        
        .wallet-options {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 8px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
          border: 1px solid #e1e5e9;
          min-width: 200px;
          z-index: 1000;
        }
        
        .wallet-option {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 16px;
          border: none;
          background: none;
          text-align: left;
          cursor: pointer;
          font-size: 0.9rem;
          color: #333;
          transition: background-color 0.2s ease;
        }
        
        .wallet-option:first-child {
          border-radius: 12px 12px 0 0;
        }
        
        .wallet-option:last-child {
          border-radius: 0 0 12px 12px;
        }
        
        .wallet-option:hover {
          background-color: #f8f9fa;
        }
        
        .wallet-option span {
          font-size: 1.2rem;
        }
        
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </header>
  );
};

export default Header;