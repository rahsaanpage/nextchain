const ProductTracker = artifacts.require("ProductTracker");

contract("ProductTracker", (accounts) => {
  let productTracker;
  const [owner, handler1, handler2, inspector1] = accounts;
  const productId = 1;

  beforeEach(async () => {
    productTracker = await ProductTracker.new({ from: owner });
  });

  describe("Tracking Events", () => {
    it("should add tracking event", async () => {
      const tx = await productTracker.addTrackingEvent(
        productId,
        "Created",
        "Farm Location",
        "Product created at origin",
        { from: handler1 }
      );

      const events = await productTracker.getTrackingHistory(productId);
      assert.equal(events.length, 1);
      assert.equal(events[0].eventType, "Created");
      assert.equal(events[0].location, "Farm Location");
      assert.equal(events[0].handler, handler1);
      assert.equal(events[0].notes, "Product created at origin");

      // Check event emission
      assert.equal(tx.logs[0].event, "TrackingEventAdded");
      assert.equal(tx.logs[0].args.productId.toNumber(), productId);
    });

    it("should not allow empty event type or location", async () => {
      try {
        await productTracker.addTrackingEvent(productId, "", "Location", "Notes", { from: handler1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Event type cannot be empty");
      }

      try {
        await productTracker.addTrackingEvent(productId, "Event", "", "Notes", { from: handler1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Location cannot be empty");
      }
    });

    it("should track multiple events for same product", async () => {
      await productTracker.addTrackingEvent(productId, "Created", "Farm", "Created", { from: handler1 });
      await productTracker.addTrackingEvent(productId, "Shipped", "Port", "Shipped", { from: handler2 });

      const events = await productTracker.getTrackingHistory(productId);
      assert.equal(events.length, 2);
      assert.equal(events[1].eventType, "Shipped");
      assert.equal(events[1].handler, handler2);
    });

    it("should return correct event count", async () => {
      await productTracker.addTrackingEvent(productId, "Created", "Farm", "Created", { from: handler1 });
      await productTracker.addTrackingEvent(productId, "Shipped", "Port", "Shipped", { from: handler1 });

      const count = await productTracker.getEventCount(productId);
      assert.equal(count.toNumber(), 2);
    });
  });

  describe("Quality Checks", () => {
    beforeEach(async () => {
      // Owner is automatically authorized as inspector
    });

    it("should add quality check by authorized inspector", async () => {
      const tx = await productTracker.addQualityCheck(
        productId,
        true,
        "Excellent quality",
        95,
        { from: owner }
      );

      const checks = await productTracker.getQualityHistory(productId);
      assert.equal(checks.length, 1);
      assert.equal(checks[0].passed, true);
      assert.equal(checks[0].notes, "Excellent quality");
      assert.equal(checks[0].score.toNumber(), 95);
      assert.equal(checks[0].inspector, owner);

      // Check event emission
      assert.equal(tx.logs[0].event, "QualityCheckAdded");
      assert.equal(tx.logs[0].args.productId.toNumber(), productId);
      assert.equal(tx.logs[0].args.passed, true);
    });

    it("should not allow unauthorized users to add quality checks", async () => {
      try {
        await productTracker.addQualityCheck(productId, true, "Good quality", 90, { from: handler1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Not authorized inspector");
      }
    });

    it("should not allow score greater than 100", async () => {
      try {
        await productTracker.addQualityCheck(productId, true, "Great", 105, { from: owner });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Score must be between 0 and 100");
      }
    });

    it("should return latest quality check", async () => {
      await productTracker.addQualityCheck(productId, true, "Good", 85, { from: owner });
      await productTracker.addQualityCheck(productId, true, "Excellent", 95, { from: owner });

      const latest = await productTracker.getLatestQualityCheck(productId);
      assert.equal(latest.passed, true);
      assert.equal(latest.notes, "Excellent");
      assert.equal(latest.score.toNumber(), 95);
      assert.equal(latest.inspector, owner);
    });

    it("should calculate average quality score", async () => {
      await productTracker.addQualityCheck(productId, true, "Good", 80, { from: owner });
      await productTracker.addQualityCheck(productId, true, "Great", 90, { from: owner });
      await productTracker.addQualityCheck(productId, true, "Excellent", 95, { from: owner });

      const average = await productTracker.getAverageQualityScore(productId);
      assert.equal(average.toNumber(), 88); // (80 + 90 + 95) / 3 = 88.33... = 88 (integer division)
    });

    it("should return correct quality check count", async () => {
      await productTracker.addQualityCheck(productId, true, "Good", 85, { from: owner });
      await productTracker.addQualityCheck(productId, false, "Poor", 45, { from: owner });

      const count = await productTracker.getQualityCheckCount(productId);
      assert.equal(count.toNumber(), 2);
    });

    it("should fail when getting latest check for product with no checks", async () => {
      try {
        await productTracker.getLatestQualityCheck(productId);
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "No quality checks found");
      }
    });

    it("should fail when calculating average for product with no checks", async () => {
      try {
        await productTracker.getAverageQualityScore(productId);
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "No quality checks found");
      }
    });
  });

  describe("Inspector Authorization", () => {
    it("should authorize new inspector", async () => {
      const tx = await productTracker.authorizeInspector(inspector1, { from: owner });
      
      const isAuthorized = await productTracker.authorizedInspectors(inspector1);
      assert.equal(isAuthorized, true);

      // Check event emission
      assert.equal(tx.logs[0].event, "InspectorAuthorized");
      assert.equal(tx.logs[0].args.inspector, inspector1);
    });

    it("should revoke inspector authorization", async () => {
      await productTracker.authorizeInspector(inspector1, { from: owner });
      const tx = await productTracker.revokeInspector(inspector1, { from: owner });
      
      const isAuthorized = await productTracker.authorizedInspectors(inspector1);
      assert.equal(isAuthorized, false);

      // Check event emission
      assert.equal(tx.logs[0].event, "InspectorRevoked");
      assert.equal(tx.logs[0].args.inspector, inspector1);
    });

    it("should not allow non-owners to manage inspector authorization", async () => {
      try {
        await productTracker.authorizeInspector(inspector1, { from: handler1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Ownable: caller is not the owner");
      }

      try {
        await productTracker.revokeInspector(inspector1, { from: handler1 });
        assert.fail("Should have thrown an error");
      } catch (error) {
        assert.include(error.message, "Ownable: caller is not the owner");
      }
    });

    it("should allow newly authorized inspector to add quality checks", async () => {
      await productTracker.authorizeInspector(inspector1, { from: owner });
      
      await productTracker.addQualityCheck(productId, true, "Good inspection", 88, { from: inspector1 });
      
      const checks = await productTracker.getQualityHistory(productId);
      assert.equal(checks.length, 1);
      assert.equal(checks[0].inspector, inspector1);
    });
  });
});