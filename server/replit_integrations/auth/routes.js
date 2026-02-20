import { isAuthenticated } from "./replitAuth.js";
import { User } from "@shared/schema.js";

export function registerAuthRoutes(app) {
  app.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await User.findOne({ id: userId });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const obj = user.toObject();
      res.json({
        id: obj.id,
        email: obj.email,
        firstName: obj.firstName,
        lastName: obj.lastName,
        profileImageUrl: obj.profileImageUrl,
        authProvider: obj.authProvider || 'email',
        emailVerified: obj.emailVerified || false,
        role: obj.role || 'user',
        assignedRoleId: obj.assignedRoleId || null,
        partnerId: obj.partnerId || null,
        createdAt: obj.createdAt,
        updatedAt: obj.updatedAt,
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
