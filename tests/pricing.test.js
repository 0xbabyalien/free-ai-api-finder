const test = require("node:test");
const assert = require("node:assert/strict");
const { classifyPricing } = require("../src/services/pricing");

test("zero-priced model is free", () => {
  assert.equal(classifyPricing({ promptPrice: 0, completionPrice: 0 }), "free");
});
test("limited quota is free tier", () => {
  assert.equal(classifyPricing({ freeQuota: true }), "free_tier");
});
test("trial credits are not permanent free", () => {
  assert.equal(classifyPricing({ trialCredits: true }), "trial");
});
test("unknown evidence stays unknown", () => {
  assert.equal(classifyPricing({}), "unknown");
});
