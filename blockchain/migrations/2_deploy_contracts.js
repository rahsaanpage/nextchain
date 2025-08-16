const NXTToken = artifacts.require("NXTToken");
const SupplyChain = artifacts.require("SupplyChain");
const ProductTracker = artifacts.require("ProductTracker");

module.exports = async function (deployer, network, accounts) {
  // Deploy NXT Token first
  await deployer.deploy(NXTToken);
  const nxtToken = await NXTToken.deployed();
  
  console.log("NXTToken deployed at:", nxtToken.address);
  
  // Deploy SupplyChain contract with NXT token address
  await deployer.deploy(SupplyChain, nxtToken.address);
  const supplyChain = await SupplyChain.deployed();
  
  console.log("SupplyChain deployed at:", supplyChain.address);
  
  // Deploy ProductTracker contract
  await deployer.deploy(ProductTracker);
  const productTracker = await ProductTracker.deployed();
  
  console.log("ProductTracker deployed at:", productTracker.address);
  
  // Set up initial configurations
  if (network !== 'mainnet') {
    // Add SupplyChain contract as a minter for NXT tokens
    await nxtToken.addMinter(supplyChain.address);
    console.log("Added SupplyChain as NXT token minter");
    
    // Authorize ProductTracker in SupplyChain if needed
    // await supplyChain.authorizeHandler(productTracker.address);
    
    console.log("Initial setup completed");
  }
};