import { FeatureFlag } from "@shared/schema.js";

export function requireFeature(featureName: string) {
  return async (req, res, next) => {
    const feature = await FeatureFlag.findOne({
      tenantId: req.tenantId,
      featureName,
      enabled: true
    });

    if (!feature) return res.status(403).json({ message: "Feature not enabled" });

    next();
  };
}
