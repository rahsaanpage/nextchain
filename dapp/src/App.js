import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Web3 from 'web3';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ProductForm from './components/ProductForm';
import ProductTracker from './components/ProductTracker';
import ParticipantRegistration from './components/ParticipantRegistration';
import { Web3Provider } from './context/Web3Context';
import './App.css';

function App() {
  const [web3, setWeb3] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [connected, setConnected] = useState(false);
  const [walletType, setWalletType] = useState('');

  useEffect(() => {
    initWeb3();
  }, []);

  const initWeb3 = async () => {
    try {
      // Auto-connect to local Ganache for development
      const web3Instance = new Web3('http://localhost:8545');
      setWeb3(web3Instance);
      const accounts = await web3Instance.eth.getAccounts();
      setAccounts(accounts);
      setConnected(true);
      setWalletType('Ganache Local');
    } catch (error) {
      console.error('Failed to connect to local blockchain:', error);
    }
  };

  const connectWallet = async (walletChoice = 'auto') => {
    try {
      if (walletChoice === 'metamask' && window.ethereum && window.ethereum.isMetaMask) {
        const web3Instance = new Web3(window.ethereum);
        setWeb3(web3Instance);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const accounts = await web3Instance.eth.getAccounts();
        setAccounts(accounts);
        setConnected(true);
        setWalletType('MetaMask');
      } else if (walletChoice === 'coinbase' && window.ethereum && window.ethereum.isCoinbaseWallet) {
        const web3Instance = new Web3(window.ethereum);
        setWeb3(web3Instance);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const accounts = await web3Instance.eth.getAccounts();
        setAccounts(accounts);
        setConnected(true);
        setWalletType('Coinbase Wallet');
      } else if (walletChoice === 'walletconnect' && window.WalletConnect) {
        // WalletConnect integration would go here
        console.log('WalletConnect not implemented in this demo');
      } else {
        // Fallback to local ganache or auto-detect
        if (window.ethereum) {
          const web3Instance = new Web3(window.ethereum);
          setWeb3(web3Instance);
          await window.ethereum.request({ method: 'eth_requestAccounts' });
          const accounts = await web3Instance.eth.getAccounts();
          setAccounts(accounts);
          setConnected(true);
          
          // Detect wallet type
          if (window.ethereum.isMetaMask) {
            setWalletType('MetaMask');
          } else if (window.ethereum.isCoinbaseWallet) {
            setWalletType('Coinbase Wallet');
          } else {
            setWalletType('Unknown Wallet');
          }
        } else {
          // Use local Ganache
          const web3Instance = new Web3('http://localhost:8545');
          setWeb3(web3Instance);
          const accounts = await web3Instance.eth.getAccounts();
          setAccounts(accounts);
          setConnected(true);
          setWalletType('Ganache Local');
        }
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  };

  return (
    <Web3Provider value={{ web3, accounts, connected, connectWallet, walletType }}>
      <Router>
        <div className="App">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/register" element={<ParticipantRegistration />} />
              <Route path="/create-product" element={<ProductForm />} />
              <Route path="/track/:productId" element={<ProductTracker />} />
              <Route path="/track" element={<ProductTracker />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </Web3Provider>
  );
}

export default App;