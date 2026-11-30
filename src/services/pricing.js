/**
 * Conservative classifier: never call something free based only on open weights,
 * repository tags, or an unverified community list.
 */
function classifyPricing({ promptPrice, completionPrice, freeQuota, trialCredits, paidEvidence }) {
  if (promptPrice === 0 && completionPrice === 0) return "free";
  if (freeQuota === true) return "free_tier";
  if (trialCredits === true) return "trial";
  if (paidEvidence === true || Number(promptPrice) > 0 || Number(completionPrice) > 0) return "paid";
  return "unknown";
}
module.exports = { classifyPricing };
