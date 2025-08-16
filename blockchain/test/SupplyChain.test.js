const SupplyChain = artifacts.require("SupplyChain");
const NXTToken = artifacts.require("NXTToken");

contract("SupplyChain", (accounts) => {
  let supplyChain;
  let nxtToken;
  const [owner, participant1, participant2, participant3] = accounts;

  beforeEach(async () => {
    nxtToken = await NXTToken.new({ from: owner });
    supplyChain = await SupplyChain.new(nxtToken.address, { from: owner });
  });

  describe("Participant Registration", () => {
    it("should register a participant", async () => {
      await supplyChain.registerParticipant("Farm ABC", "Producer", { from: participant1 });
      
      const participant = await supplyChain.getParticipant(participant1);
      assert.equal(participant.name, "Farm ABC");
      assert.equal(participant.role, "Producer");
      assert.equal(participant.isActive, true);
      assert.equal(participant.reputation.toNumber(), 100);
    });

    it("should not allow duplicate registration", async () => {
      await supplyChain.registerParticipant("Farm ABC", "Producer", { from: participant1 });
      
      try {
        await supplyChain.registerParticipant("Farm XYZ", "Producer", { from: participant1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Participant already registered");
      }
    });

    it("should not allow empty name or role", async () => {
      try {
        await supplyChain.registerParticipant("", "Producer", { from: participant1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Name cannot be empty");
      }

      try {
        await supplyChain.registerParticipant("Farm ABC", "", { from: participant1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Role cannot be empty");
      }
    });
  });

  describe("Product Creation", () => {
    beforeEach(async () => {
      await supplyChain.registerParticipant("Farm ABC", "Producer", { from: participant1 });
    });

    it("should create a product", async () => {
      const tx = await supplyChain.createProduct(
        "Organic Coffee",
        "Premium organic coffee beans",
        "Colombia",
        { from: participant1 }
      );

      const product = await supplyChain.getProduct(1);
      assert.equal(product.name, "Organic Coffee");
      assert.equal(product.description, "Premium organic coffee beans");
      assert.equal(product.creator, participant1);
      assert.equal(product.currentOwner, participant1);
      assert.equal(product.state.toNumber(), 0); // Created state

      // Check events
      assert.equal(tx.logs[0].event, "ProductCreated");
      assert.equal(tx.logs[0].args.productId.toNumber(), 1);
    });

    it("should not allow unregistered participants to create products", async () => {
      try {
        await supplyChain.createProduct(
          "Organic Coffee",
          "Premium organic coffee beans",
          "Colombia",
          { from: participant2 }
        );
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Must be registered participant");
      }
    });

    it("should increment product counter", async () => {
      await supplyChain.createProduct("Product 1", "Description 1", "Location 1", { from: participant1 });
      await supplyChain.createProduct("Product 2", "Description 2", "Location 2", { from: participant1 });
      
      const counter = await supplyChain.productCounter();
      assert.equal(counter.toNumber(), 2);
    });
  });

  describe("Product Transfer", () => {
    beforeEach(async () => {
      await supplyChain.registerParticipant("Farm ABC", "Producer", { from: participant1 });
      await supplyChain.registerParticipant("Distributor XYZ", "Distributor", { from: participant2 });
      await supplyChain.createProduct("Organic Coffee", "Premium beans", "Colombia", { from: participant1 });
    });

    it("should transfer product ownership", async () => {
      const tx = await supplyChain.transferProduct(1, participant2, "Processing Plant", { from: participant1 });
      
      const product = await supplyChain.getProduct(1);
      assert.equal(product.currentOwner, participant2);
      assert.equal(product.state.toNumber(), 1); // InTransit state

      // Check reputation increase
      const participant = await supplyChain.getParticipant(participant1);
      assert.equal(participant.reputation.toNumber(), 110); // 100 + 10 reward

      // Check events
      assert.equal(tx.logs[0].event, "ProductTransferred");
      assert.equal(tx.logs[0].args.productId.toNumber(), 1);
      assert.equal(tx.logs[0].args.from, participant1);
      assert.equal(tx.logs[0].args.to, participant2);
    });

    it("should not allow non-owners to transfer", async () => {
      try {
        await supplyChain.transferProduct(1, participant2, "Processing Plant", { from: participant2 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Not the product owner");
      }
    });

    it("should not transfer to unregistered participant", async () => {
      try {
        await supplyChain.transferProduct(1, participant3, "Processing Plant", { from: participant1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "New owner must be registered");
      }
    });
  });

  describe("Product Verification", () => {
    beforeEach(async () => {
      await supplyChain.registerParticipant("Farm ABC", "Producer", { from: participant1 });
      await supplyChain.createProduct("Organic Coffee", "Premium beans", "Colombia", { from: participant1 });
    });

    it("should allow owner to verify product", async () => {
      const tx = await supplyChain.verifyProduct(1, { from: owner });
      
      const product = await supplyChain.getProduct(1);
      assert.equal(product.state.toNumber(), 3); // Verified state

      // Check double reputation reward
      const participant = await supplyChain.getParticipant(participant1);
      assert.equal(participant.reputation.toNumber(), 120); // 100 + 20 reward
    });

    it("should not allow unauthorized users to verify", async () => {
      try {
        await supplyChain.verifyProduct(1, { from: participant1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Not authorized");
      }
    });
  });

  describe("Authorization Management", () => {
    it("should allow owner to authorize handlers", async () => {
      await supplyChain.authorizeHandler(participant1, { from: owner });
      const isAuthorized = await supplyChain.authorizedHandlers(participant1);
      assert.equal(isAuthorized, true);
    });

    it("should allow owner to revoke handlers", async () => {
      await supplyChain.authorizeHandler(participant1, { from: owner });
      await supplyChain.revokeHandler(participant1, { from: owner });
      const isAuthorized = await supplyChain.authorizedHandlers(participant1);
      assert.equal(isAuthorized, false);
    });

    it("should not allow non-owners to manage authorization", async () => {
      try {
        await supplyChain.authorizeHandler(participant2, { from: participant1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Ownable: caller is not the owner");
      }
    });
  });
});