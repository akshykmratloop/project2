import { User } from "@shared/schema.js";

export async function tenantMiddleware(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.user.tenantId) {
    req.tenantId = req.user.tenantId;
    return next();
  }

  try {
    const dbUser = await User.findOne({ id: req.user.id });
    if (!dbUser || !dbUser.tenantId) {
      return res.status(403).json({ message: "No tenant assigned to this user" });
    }
    req.tenantId = dbUser.tenantId;
    return next();
  } catch (err) {
    console.error("Tenant middleware error:", err);
    return res.status(500).json({ message: "Failed to resolve tenant" });
  }
}
