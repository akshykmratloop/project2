import { isAuthenticated } from "./replitAuth.js";
import { User } from "@shared/schema.js";
import bcrypt from "bcryptjs";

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

  app.patch("/api/auth/profile", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const { firstName, lastName, profileImageUrl } = req.body;

      const updates = {};
      if (firstName !== undefined) updates.firstName = firstName.trim();
      if (lastName !== undefined) updates.lastName = lastName.trim();
      if (profileImageUrl !== undefined) updates.profileImageUrl = profileImageUrl;
      updates.updatedAt = new Date();

      const user = await User.findOneAndUpdate({ id: userId }, updates, { new: true });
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
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.post("/api/auth/change-password", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new passwords are required" });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
      }

      const user = await User.findOne({ id: userId });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.authProvider !== 'email') {
        return res.status(400).json({ message: "Password change is only available for email accounts" });
      }

      if (!user.passwordHash) {
        return res.status(400).json({ message: "No password set for this account" });
      }

      const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isValid) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(newPassword, salt);
      await User.findOneAndUpdate({ id: userId }, { passwordHash, updatedAt: new Date() });

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });
}
