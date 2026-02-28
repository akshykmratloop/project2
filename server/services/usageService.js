import { UsageMeter } from "../../shared/schema.js";

export async function recordUsage(tenantId, metricType, quantity = 1) {
  const period = new Date().toISOString().slice(0, 7);
  await UsageMeter.updateOne(
    { tenantId, metricType, period },
    { $inc: { quantity } },
    { upsert: true }
  );
}
