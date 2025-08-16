// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract ProductTracker is Ownable, ReentrancyGuard {
    
    struct TrackingEvent {
        uint256 timestamp;
        string eventType;
        string location;
        address handler;
        string notes;
    }
    
    struct QualityCheck {
        uint256 timestamp;
        address inspector;
        bool passed;
        string notes;
        uint256 score; // Score out of 100
    }
    
    mapping(uint256 => TrackingEvent[]) public productEvents;
    mapping(uint256 => QualityCheck[]) public productQualityChecks;
    mapping(address => bool) public authorizedInspectors;
    
    event TrackingEventAdded(uint256 indexed productId, string eventType, string location, address handler);
    event QualityCheckAdded(uint256 indexed productId, address indexed inspector, bool passed, uint256 score);
    event InspectorAuthorized(address indexed inspector);
    event InspectorRevoked(address indexed inspector);
    
    modifier onlyInspector() {
        require(authorizedInspectors[msg.sender] || msg.sender == owner(), "Not authorized inspector");
        _;
    }
    
    constructor() {
        authorizedInspectors[msg.sender] = true;
    }
    
    function addTrackingEvent(
        uint256 _productId,
        string memory _eventType,
        string memory _location,
        string memory _notes
    ) external {
        require(_productId > 0, "Invalid product ID");
        require(bytes(_eventType).length > 0, "Event type cannot be empty");
        require(bytes(_location).length > 0, "Location cannot be empty");
        
        productEvents[_productId].push(TrackingEvent({
            timestamp: block.timestamp,
            eventType: _eventType,
            location: _location,
            handler: msg.sender,
            notes: _notes
        }));
        
        emit TrackingEventAdded(_productId, _eventType, _location, msg.sender);
    }
    
    function addQualityCheck(
        uint256 _productId,
        bool _passed,
        string memory _notes,
        uint256 _score
    ) external onlyInspector {
        require(_productId > 0, "Invalid product ID");
        require(_score <= 100, "Score must be between 0 and 100");
        
        productQualityChecks[_productId].push(QualityCheck({
            timestamp: block.timestamp,
            inspector: msg.sender,
            passed: _passed,
            notes: _notes,
            score: _score
        }));
        
        emit QualityCheckAdded(_productId, msg.sender, _passed, _score);
    }
    
    function authorizeInspector(address _inspector) external onlyOwner {
        authorizedInspectors[_inspector] = true;
        emit InspectorAuthorized(_inspector);
    }
    
    function revokeInspector(address _inspector) external onlyOwner {
        authorizedInspectors[_inspector] = false;
        emit InspectorRevoked(_inspector);
    }
    
    function getTrackingHistory(uint256 _productId) external view returns (TrackingEvent[] memory) {
        return productEvents[_productId];
    }
    
    function getQualityHistory(uint256 _productId) external view returns (QualityCheck[] memory) {
        return productQualityChecks[_productId];
    }
    
    function getLatestQualityCheck(uint256 _productId) external view returns (
        uint256 timestamp,
        address inspector,
        bool passed,
        string memory notes,
        uint256 score
    ) {
        require(productQualityChecks[_productId].length > 0, "No quality checks found");
        
        QualityCheck storage latestCheck = productQualityChecks[_productId][productQualityChecks[_productId].length - 1];
        return (
            latestCheck.timestamp,
            latestCheck.inspector,
            latestCheck.passed,
            latestCheck.notes,
            latestCheck.score
        );
    }
    
    function getAverageQualityScore(uint256 _productId) external view returns (uint256) {
        QualityCheck[] storage checks = productQualityChecks[_productId];
        require(checks.length > 0, "No quality checks found");
        
        uint256 totalScore = 0;
        for (uint256 i = 0; i < checks.length; i++) {
            totalScore += checks[i].score;
        }
        
        return totalScore / checks.length;
    }
    
    function getEventCount(uint256 _productId) external view returns (uint256) {
        return productEvents[_productId].length;
    }
    
    function getQualityCheckCount(uint256 _productId) external view returns (uint256) {
        return productQualityChecks[_productId].length;
    }
}