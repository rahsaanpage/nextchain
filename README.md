# NextChain - Blockchain Supply Chain Management

NextChain is a decentralized supply chain management system built on Ethereum that provides transparency, traceability, and accountability for products throughout their journey from origin to consumer.

## 🌟 Features

- **Product Provenance**: Track products from raw material to final consumer
- **Immutable Records**: All transactions recorded on blockchain as immutable ledger entries
- **Smart Contracts**: Automated agreements and processes using Ethereum smart contracts
- **Tokenization**: Native NXT token for transaction fees and participant rewards
- **Quality Assurance**: Built-in quality check and verification system
- **Participant Management**: Role-based access control for supply chain participants
- **Real-time Tracking**: Live updates on product location and status

## 🏗️ Architecture

The project consists of three main components:

### Smart Contracts (Blockchain Layer)
- **SupplyChain.sol**: Core contract managing products, participants, and ownership transfers
- **ProductTracker.sol**: Detailed tracking events and quality checks
- **NXTToken.sol**: ERC-20 token for ecosystem transactions and rewards

### dApp Frontend (React.js)
- Modern responsive web interface
- Web3 wallet integration (MetaMask/Ganache)
- Real-time blockchain interaction
- Dashboard for supply chain management

### Infrastructure (Docker)
- Ganache CLI for local blockchain development
- Containerized development environment
- Automated deployment and testing

## 🚀 Quick Start

### Prerequisites

- [Docker](https://www.docker.com/get-started) and Docker Compose
- [Node.js](https://nodejs.org/) (v16 or higher)
- [Git](https://git-scm.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nextchain
   ```

2. **Start the development environment**
   ```bash
   docker-compose up --build
   ```

   This will start:
   - Ganache blockchain on `http://localhost:8545`
   - React dApp on `http://localhost:3000`
   - Smart contract deployment

3. **Access the application**
   - Open your browser and navigate to `http://localhost:3000`
   - The dApp will automatically connect to the local Ganache blockchain

### Manual Setup (Alternative)

If you prefer to run components individually:

1. **Start Ganache**
   ```bash
   cd nextchain
   docker-compose up ganache
   ```

2. **Deploy Smart Contracts**
   ```bash
   cd blockchain
   npm install
   npm run migrate
   ```

3. **Start the dApp**
   ```bash
   cd dapp
   npm install
   npm start
   ```

## 🔧 Development

### Project Structure

```
nextchain/
├── docker-compose.yml          # Multi-container configuration
├── blockchain/                 # Smart contracts and blockchain code
│   ├── contracts/              # Solidity smart contracts
│   │   ├── SupplyChain.sol    # Main supply chain contract
│   │   ├── ProductTracker.sol # Product tracking contract
│   │   └── NXTToken.sol       # ERC-20 token contract
│   ├── migrations/            # Deployment scripts
│   ├── test/                  # Smart contract tests
│   ├── truffle-config.js      # Truffle configuration
│   └── Dockerfile
├── dapp/                      # React frontend application
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── context/          # Web3 context providers
│   │   └── utils/            # Utility functions
│   ├── public/
│   └── Dockerfile
└── README.md
```

### Smart Contract Development

1. **Compile contracts**
   ```bash
   cd blockchain
   npm run compile
   ```

2. **Run tests**
   ```bash
   npm test
   ```

3. **Deploy to local network**
   ```bash
   npm run migrate
   ```

### Frontend Development

1. **Start development server**
   ```bash
   cd dapp
   npm start
   ```

2. **Build for production**
   ```bash
   npm run build
   ```

## 📊 Smart Contract API

### SupplyChain Contract

#### Key Functions

- `registerParticipant(name, role)`: Register as a supply chain participant
- `createProduct(name, description, location)`: Create a new product
- `transferProduct(productId, newOwner, location)`: Transfer product ownership
- `verifyProduct(productId)`: Verify product authenticity
- `getProduct(productId)`: Get product information
- `getParticipant(address)`: Get participant details

#### Events

- `ProductCreated(productId, name, creator)`
- `ProductTransferred(productId, from, to)`
- `ProductStateChanged(productId, newState)`
- `ParticipantRegistered(participant, name, role)`

### ProductTracker Contract

#### Key Functions

- `addTrackingEvent(productId, eventType, location, notes)`: Add tracking event
- `addQualityCheck(productId, passed, notes, score)`: Add quality inspection
- `getTrackingHistory(productId)`: Get all tracking events
- `getQualityHistory(productId)`: Get all quality checks
- `getAverageQualityScore(productId)`: Calculate average quality score

## 🎯 Usage Guide

### For Producers

1. **Register as Participant**
   - Navigate to "Register" page
   - Fill in your details and role (Producer)
   - Submit the registration transaction

2. **Create Products**
   - Go to "Create Product" page
   - Enter product details and initial location
   - Submit to register on blockchain

3. **Track Progress**
   - Use "Track Product" to monitor your products
   - View complete supply chain journey

### For Distributors/Retailers

1. **Register with appropriate role**
2. **Receive product transfers from producers**
3. **Update product locations during transit**
4. **Transfer to next participant in chain**

### For Quality Inspectors

1. **Get authorized by contract owner**
2. **Perform quality checks on products**
3. **Record inspection results on blockchain**

## 🧪 Testing

### Smart Contract Tests

```bash
cd blockchain
npm test
```

### Test Coverage

The test suite covers:
- Participant registration and management
- Product creation and lifecycle
- Ownership transfers and verification
- Quality checks and tracking events
- Authorization and access control
- Error handling and edge cases

## 🔒 Security

### Access Control

- **Ownable Pattern**: Contract owner has administrative privileges
- **Role-based Access**: Different permissions for participants and inspectors
- **Modifier Guards**: Function-level access restrictions

### Best Practices

- Input validation on all functions
- Reentrancy protection using OpenZeppelin guards
- Safe math operations (Solidity 0.8+)
- Event logging for transparency

## 🌐 Network Configuration

### Local Development (Ganache)
- **Network ID**: 1337
- **RPC URL**: http://localhost:8545
- **Accounts**: 10 pre-funded accounts
- **Gas Limit**: 6,721,975
- **Gas Price**: 20 Gwei

### Testnet Deployment

To deploy on Ethereum testnets (Goerli, Sepolia):

1. **Update truffle-config.js** with testnet settings
2. **Set environment variables** for mnemonic and Infura API key
3. **Deploy**: `truffle migrate --network testnet`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

### Development Guidelines

- Follow Solidity style guide for smart contracts
- Use ESLint/Prettier for JavaScript code
- Write comprehensive tests for new features
- Update documentation for API changes

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Ethereum Documentation](https://ethereum.org/developers/)
- [Truffle Framework](https://trufflesuite.com/)
- [OpenZeppelin Contracts](https://openzeppelin.com/contracts/)
- [React Documentation](https://reactjs.org/)
- [Web3.js Documentation](https://web3js.readthedocs.io/)

## 📞 Support

For questions and support:
- Create an issue in the GitHub repository
- Check the documentation
- Review the test files for usage examples

---

**NextChain** - Building transparent and accountable supply chains with blockchain technology.