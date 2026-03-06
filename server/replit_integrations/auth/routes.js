import { isAuthenticated } from "./replitAuth.js";
import { User, SystemSettings } from "../../../shared/schema.ts";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { generateSecret as otpGenerateSecret, generateSync as otpGenerateSync, verifySync as otpVerifySync, generateURI as otpGenerateURI } from "otplib";
import QRCode from "qrcode";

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
        phone: obj.phone || null,
        phoneVerified: obj.phoneVerified || false,
        twoFactorEnabled: obj.twoFactorEnabled || false,
        role: obj.role || 'user',
        assignedRoleId: obj.assignedRoleId || null,
        partnerId: obj.partnerId || null,
        createdAt: obj.createdAt,
        updatedAt: obj.updatedAt,
        isImpersonating: !!req.session.isImpersonating,
        originalAdminId: req.session.originalAdminId || null,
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
        phone: obj.phone || null,
        phoneVerified: obj.phoneVerified || false,
        twoFactorEnabled: obj.twoFactorEnabled || false,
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

  app.post("/api/auth/2fa/setup", isAuthenticated, async (req, res) => {
    try {
      const tfaSetting = await SystemSettings.findOne({ key: 'twoFactorEnabled' });
      if (tfaSetting && tfaSetting.value === false) {
        return res.status(403).json({ message: "Two-factor authentication is globally disabled" });
      }

      const userId = req.user.id;
      const user = await User.findOne({ id: userId });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.twoFactorEnabled) {
        return res.status(400).json({ message: "Two-factor authentication is already enabled" });
      }

      const secret = otpGenerateSecret();
      const appName = 'Chatter-Box.ai';
      const otpauthUrl = otpGenerateURI({ issuer: appName, label: user.email || userId, secret, type: 'totp' });

      user.twoFactorSecret = secret;
      user.updatedAt = new Date();
      await user.save();

      const qrDataUrl = await QRCode.toDataURL(otpauthUrl);
      res.json({ secret, otpauthUrl, qrDataUrl });
    } catch (error) {
      console.error("2FA setup error:", error);
      res.status(500).json({ message: "Failed to setup 2FA" });
    }
  });

  app.post("/api/auth/2fa/verify-setup", isAuthenticated, async (req, res) => {
    try {
      const tfaSetting = await SystemSettings.findOne({ key: 'twoFactorEnabled' });
      if (tfaSetting && tfaSetting.value === false) {
        return res.status(403).json({ message: "Two-factor authentication is globally disabled" });
      }

      const userId = req.user.id;
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({ message: "Verification token is required" });
      }

      const user = await User.findOne({ id: userId });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!user.twoFactorSecret) {
        return res.status(400).json({ message: "Please initiate 2FA setup first" });
      }

      if (user.twoFactorEnabled) {
        return res.status(400).json({ message: "Two-factor authentication is already enabled" });
      }

      const result = otpVerifySync({ token, secret: user.twoFactorSecret });
      const isValid = result && result.valid;
      if (!isValid) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      const backupCodes = [];
      for (let i = 0; i < 10; i++) {
        backupCodes.push(crypto.randomBytes(4).toString('hex'));
      }

      user.twoFactorEnabled = true;
      user.twoFactorBackupCodes = backupCodes;
      user.updatedAt = new Date();
      await user.save();

      res.json({ 
        message: "Two-factor authentication enabled successfully",
        backupCodes
      });
    } catch (error) {
      console.error("2FA verify-setup error:", error);
      res.status(500).json({ message: "Failed to verify 2FA setup" });
    }
  });

  app.post("/api/auth/2fa/disable", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({ message: "Password is required to disable 2FA" });
      }

      const user = await User.findOne({ id: userId });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!user.twoFactorEnabled) {
        return res.status(400).json({ message: "Two-factor authentication is not enabled" });
      }

      if (!user.passwordHash) {
        return res.status(400).json({ message: "No password set for this account" });
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return res.status(400).json({ message: "Invalid password" });
      }

      user.twoFactorEnabled = false;
      user.twoFactorSecret = undefined;
      user.twoFactorBackupCodes = [];
      user.updatedAt = new Date();
      await user.save();

      res.json({ message: "Two-factor authentication disabled successfully" });
    } catch (error) {
      console.error("2FA disable error:", error);
      res.status(500).json({ message: "Failed to disable 2FA" });
    }
  });

  app.post("/api/auth/2fa/verify", async (req, res) => {
    try {
      const { token, userId, challengeToken } = req.body;

      if (!token || !userId || !challengeToken) {
        return res.status(400).json({ message: "Token, userId, and challengeToken are required" });
      }

      const challenge = req.session?.twoFAChallenge;
      if (!challenge || challenge.userId !== userId || challenge.token !== challengeToken) {
        return res.status(401).json({ message: "Invalid or expired challenge. Please log in again." });
      }

      if (Date.now() > challenge.expiresAt) {
        delete req.session.twoFAChallenge;
        return res.status(401).json({ message: "Challenge expired. Please log in again." });
      }

      const user = await User.findOne({ id: userId });
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user.twoFactorEnabled || !user.twoFactorSecret) {
        return res.status(400).json({ message: "Two-factor authentication is not enabled for this user" });
      }

      const verifyResult = otpVerifySync({ token, secret: user.twoFactorSecret });
      let isValid = verifyResult && verifyResult.valid;

      if (!isValid && user.twoFactorBackupCodes && user.twoFactorBackupCodes.length > 0) {
        const backupIndex = user.twoFactorBackupCodes.indexOf(token);
        if (backupIndex !== -1) {
          isValid = true;
          user.twoFactorBackupCodes.splice(backupIndex, 1);
          user.updatedAt = new Date();
          await user.save();
        }
      }

      if (!isValid) {
        return res.status(401).json({ message: "Invalid verification code" });
      }

      const userObj = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        authProvider: user.authProvider || 'email',
        emailVerified: user.emailVerified || false,
        twoFactorEnabled: true,
      };

      delete req.session.twoFAChallenge;

      req.login(userObj, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed after 2FA verification" });
        }
        res.json(userObj);
      });
    } catch (error) {
      console.error("2FA verify error:", error);
      res.status(500).json({ message: "Failed to verify 2FA code" });
    }
  });
}
