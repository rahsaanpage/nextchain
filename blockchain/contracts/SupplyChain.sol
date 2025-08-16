// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract SupplyChain is Ownable, ReentrancyGuard {
    
    enum ProductState { 
        Created, 
        InTransit, 
        Delivered, 
        Verified 
    }
    
    struct Product {
        uint256 id;
        string name;
        string description;
        address creator;
        address currentOwner;
        ProductState state;
        uint256 createdAt;
        uint256 lastUpdated;
        string[] locations;
        address[] handlers;
    }
    
    struct Participant {
        address participantAddress;
        string name;
        string role;
        bool isActive;
        uint256 reputation;
    }
    
    mapping(uint256 => Product) public products;
    mapping(address => Participant) public participants;
    mapping(address => bool) public authorizedHandlers;
    
    uint256 public productCounter;
    uint256 public constant REPUTATION_REWARD = 10;
    
    IERC20 public nxtToken;
    
    event ProductCreated(uint256 indexed productId, string name, address indexed creator);
    event ProductTransferred(uint256 indexed productId, address indexed from, address indexed to);
    event ProductStateChanged(uint256 indexed productId, ProductState newState);
    event LocationUpdated(uint256 indexed productId, string location);
    event ParticipantRegistered(address indexed participant, string name, string role);
    event ReputationUpdated(address indexed participant, uint256 newReputation);
    
    modifier onlyAuthorized() {
        require(authorizedHandlers[msg.sender] || msg.sender == owner(), "Not authorized");
        _;
    }
    
    modifier productExists(uint256 _productId) {
        require(_productId > 0 && _productId <= productCounter, "Product does not exist");
        _;
    }
    
    modifier onlyProductOwner(uint256 _productId) {
        require(products[_productId].currentOwner == msg.sender, "Not the product owner");
        _;
    }
    
    constructor(address _nxtToken) {
        nxtToken = IERC20(_nxtToken);
    }
    
    function registerParticipant(
        string memory _name, 
        string memory _role
    ) external {
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_role).length > 0, "Role cannot be empty");
        require(!participants[msg.sender].isActive, "Participant already registered");
        
        participants[msg.sender] = Participant({
            participantAddress: msg.sender,
            name: _name,
            role: _role,
            isActive: true,
            reputation: 100
        });
        
        emit ParticipantRegistered(msg.sender, _name, _role);
    }
    
    function createProduct(
        string memory _name,
        string memory _description,
        string memory _initialLocation
    ) external returns (uint256) {
        require(participants[msg.sender].isActive, "Must be registered participant");
        require(bytes(_name).length > 0, "Name cannot be empty");
        
        productCounter++;
        
        products[productCounter] = Product({
            id: productCounter,
            name: _name,
            description: _description,
            creator: msg.sender,
            currentOwner: msg.sender,
            state: ProductState.Created,
            createdAt: block.timestamp,
            lastUpdated: block.timestamp,
            locations: new string[](0),
            handlers: new address[](0)
        });
        
        products[productCounter].locations.push(_initialLocation);
        products[productCounter].handlers.push(msg.sender);
        
        emit ProductCreated(productCounter, _name, msg.sender);
        emit LocationUpdated(productCounter, _initialLocation);
        
        return productCounter;
    }
    
    function transferProduct(
        uint256 _productId, 
        address _newOwner, 
        string memory _newLocation
    ) external productExists(_productId) onlyProductOwner(_productId) {
        require(participants[_newOwner].isActive, "New owner must be registered");
        require(bytes(_newLocation).length > 0, "Location cannot be empty");
        
        Product storage product = products[_productId];
        address previousOwner = product.currentOwner;
        
        product.currentOwner = _newOwner;
        product.state = ProductState.InTransit;
        product.lastUpdated = block.timestamp;
        product.locations.push(_newLocation);
        product.handlers.push(_newOwner);
        
        participants[previousOwner].reputation += REPUTATION_REWARD;
        
        emit ProductTransferred(_productId, previousOwner, _newOwner);
        emit ProductStateChanged(_productId, ProductState.InTransit);
        emit LocationUpdated(_productId, _newLocation);
        emit ReputationUpdated(previousOwner, participants[previousOwner].reputation);
    }
    
    function updateProductState(
        uint256 _productId, 
        ProductState _newState
    ) external productExists(_productId) onlyAuthorized {
        products[_productId].state = _newState;
        products[_productId].lastUpdated = block.timestamp;
        
        emit ProductStateChanged(_productId, _newState);
    }
    
    function addLocation(
        uint256 _productId, 
        string memory _location
    ) external productExists(_productId) onlyProductOwner(_productId) {
        require(bytes(_location).length > 0, "Location cannot be empty");
        
        products[_productId].locations.push(_location);
        products[_productId].lastUpdated = block.timestamp;
        
        emit LocationUpdated(_productId, _location);
    }
    
    function verifyProduct(uint256 _productId) external productExists(_productId) onlyAuthorized {
        products[_productId].state = ProductState.Verified;
        products[_productId].lastUpdated = block.timestamp;
        
        participants[products[_productId].currentOwner].reputation += REPUTATION_REWARD * 2;
        
        emit ProductStateChanged(_productId, ProductState.Verified);
        emit ReputationUpdated(
            products[_productId].currentOwner, 
            participants[products[_productId].currentOwner].reputation
        );
    }
    
    function authorizeHandler(address _handler) external onlyOwner {
        authorizedHandlers[_handler] = true;
    }
    
    function revokeHandler(address _handler) external onlyOwner {
        authorizedHandlers[_handler] = false;
    }
    
    function getProduct(uint256 _productId) external view productExists(_productId) returns (
        uint256 id,
        string memory name,
        string memory description,
        address creator,
        address currentOwner,
        ProductState state,
        uint256 createdAt,
        uint256 lastUpdated
    ) {
        Product storage product = products[_productId];
        return (
            product.id,
            product.name,
            product.description,
            product.creator,
            product.currentOwner,
            product.state,
            product.createdAt,
            product.lastUpdated
        );
    }
    
    function getProductLocations(uint256 _productId) external view productExists(_productId) returns (string[] memory) {
        return products[_productId].locations;
    }
    
    function getProductHandlers(uint256 _productId) external view productExists(_productId) returns (address[] memory) {
        return products[_productId].handlers;
    }
    
    function getParticipant(address _participant) external view returns (
        string memory name,
        string memory role,
        bool isActive,
        uint256 reputation
    ) {
        Participant storage participant = participants[_participant];
        return (
            participant.name,
            participant.role,
            participant.isActive,
            participant.reputation
        );
    }
}