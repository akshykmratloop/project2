import passport from "passport";
import session from "express-session";
import MongoStore from "connect-mongo";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User } from "@shared/schema.js";

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017/chatterbox';
  
  return session({
    secret: process.env.SESSION_SECRET || 'development-secret-key',
    store: MongoStore.create({
      mongoUrl,
      ttl: sessionTtl / 1000,
      collectionName: 'sessions'
    }),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user, cb) => cb(null, user.id));
  passport.deserializeUser(async (id, cb) => {
    try {
      if (typeof id !== 'string') {
        return cb(null, false);
      }
      const user = await User.findOne({ id });
      if (!user) return cb(null, false);
      const obj = user.toObject();
      cb(null, {
        id: obj.id,
        email: obj.email,
        firstName: obj.firstName,
        lastName: obj.lastName,
        profileImageUrl: obj.profileImageUrl,
        authProvider: obj.authProvider,
        emailVerified: obj.emailVerified,
      });
    } catch (err) {
      cb(null, false);
    }
  });

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback",
      scope: ["profile", "email"],
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const googleId = profile.id;
        
        let user = await User.findOne({ googleId });
        if (!user && email) {
          user = await User.findOne({ email });
        }
        
        if (user) {
          user.googleId = googleId;
          user.firstName = user.firstName || profile.name?.givenName;
          user.lastName = user.lastName || profile.name?.familyName;
          user.profileImageUrl = user.profileImageUrl || profile.photos?.[0]?.value;
          user.emailVerified = true;
          user.updatedAt = new Date();
          await user.save();
        } else {
          user = await User.create({
            id: crypto.randomUUID(),
            email,
            firstName: profile.name?.givenName || '',
            lastName: profile.name?.familyName || '',
            profileImageUrl: profile.photos?.[0]?.value || '',
            authProvider: 'google',
            googleId,
            emailVerified: true,
          });
        }
        
        const obj = user.toObject();
        done(null, {
          id: obj.id,
          email: obj.email,
          firstName: obj.firstName,
          lastName: obj.lastName,
          profileImageUrl: obj.profileImageUrl,
          authProvider: obj.authProvider || 'google',
          emailVerified: true,
        });
      } catch (err) {
        done(err);
      }
    }));
  }

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }
      
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(409).json({ message: "An account with this email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const userId = crypto.randomUUID();
      
      const user = await User.create({
        id: userId,
        email: email.toLowerCase(),
        passwordHash,
        firstName: firstName || '',
        lastName: lastName || '',
        authProvider: 'email',
        emailVerified: false,
      });

      const userObj = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        authProvider: 'email',
        emailVerified: false,
      };

      req.login(userObj, (err) => {
        if (err) return res.status(500).json({ message: "Login failed after registration" });
        res.status(201).json(userObj);
      });
    } catch (err) {
      console.error("Registration error:", err);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const userObj = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        authProvider: user.authProvider || 'email',
        emailVerified: user.emailVerified || false,
      };

      req.login(userObj, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        res.json(userObj);
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.get("/api/auth/google", (req, res, next) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(501).json({ message: "Google login is not configured" });
    }
    passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
  });

  app.get("/api/auth/google/callback", (req, res, next) => {
    passport.authenticate("google", {
      successRedirect: "/",
      failureRedirect: "/login?error=google_failed",
    })(req, res, next);
  });

  app.get("/api/auth/microsoft", (req, res) => {
    res.status(501).json({ message: "Microsoft login requires OAuth credentials. Configure MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET." });
  });

  app.get("/api/auth/apple", (req, res) => {
    res.status(501).json({ message: "Apple login requires OAuth credentials. Configure APPLE_CLIENT_ID and APPLE_CLIENT_SECRET." });
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.json({ message: "If an account with that email exists, a reset link has been sent." });
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

      user.resetToken = resetToken;
      user.resetTokenExpiry = resetTokenExpiry;
      await user.save();

      console.log(`Password reset requested for ${email}. Token: ${resetToken}`);

      res.json({ message: "If an account with that email exists, a reset link has been sent." });
    } catch (err) {
      console.error("Forgot password error:", err);
      res.status(500).json({ message: "Failed to process reset request" });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      if (!token || !password) {
        return res.status(400).json({ message: "Token and new password are required" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }

      const user = await User.findOne({
        resetToken: token,
        resetTokenExpiry: { $gt: new Date() },
      });

      if (!user) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      user.passwordHash = await bcrypt.hash(password, 12);
      user.resetToken = undefined;
      user.resetTokenExpiry = undefined;
      user.updatedAt = new Date();
      await user.save();

      res.json({ message: "Password has been reset successfully" });
    } catch (err) {
      console.error("Reset password error:", err);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  app.get("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
      }
      req.session.destroy((err) => {
        res.redirect("/");
      });
    });
  });
}

export const isAuthenticated = async (req, res, next) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  return next();
};
