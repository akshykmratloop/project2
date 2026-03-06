import passport from "passport";
import session from "express-session";
import MongoStore from "connect-mongo";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as MicrosoftStrategy } from "passport-microsoft";
import AppleStrategy from "passport-apple";
import { User, LoginActivity, SystemSettings } from "../../../shared/schema.ts";
import { generateOTP, sendVerificationEmail } from "../../services/emailService.ts";

function getClientIp(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || req.connection?.remoteAddress || 'unknown';
}

async function trackLogin({ userId, email, ipAddress, userAgent, status, failureReason, sessionId, tenantId, role }) {
  try {
    await LoginActivity.create({
      userId: userId || 'unknown',
      email: email || 'unknown',
      ipAddress: ipAddress || 'unknown',
      userAgent: userAgent || '',
      status,
      failureReason,
      sessionId,
      tenantId,
      role,
    });
  } catch (err) {
    console.error('Failed to track login activity:', err);
  }
}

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
        tenantId: obj.tenantId,
        role: obj.role,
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

  if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
    passport.use(new MicrosoftStrategy({
      clientID: process.env.MICROSOFT_CLIENT_ID,
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
      callbackURL: "/api/auth/microsoft/callback",
      scope: ["user.read"],
      tenant: "common",
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value || profile._json?.mail || profile._json?.userPrincipalName;
        const microsoftId = profile.id;

        let user = await User.findOne({ microsoftId });
        if (!user && email) {
          user = await User.findOne({ email });
        }

        if (user) {
          user.microsoftId = microsoftId;
          user.firstName = user.firstName || profile.name?.givenName;
          user.lastName = user.lastName || profile.name?.familyName;
          user.profileImageUrl = user.profileImageUrl || profile.photos?.[0]?.value || '';
          user.emailVerified = true;
          user.updatedAt = new Date();
          await user.save();
        } else {
          user = await User.create({
            id: crypto.randomUUID(),
            email,
            firstName: profile.name?.givenName || profile.displayName || '',
            lastName: profile.name?.familyName || '',
            profileImageUrl: profile.photos?.[0]?.value || '',
            authProvider: 'microsoft',
            microsoftId,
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
          authProvider: obj.authProvider || 'microsoft',
          emailVerified: true,
        });
      } catch (err) {
        done(err);
      }
    }));
  }

  if (process.env.APPLE_CLIENT_ID && process.env.APPLE_TEAM_ID && process.env.APPLE_KEY_ID && process.env.APPLE_PRIVATE_KEY) {
    passport.use(new AppleStrategy({
      clientID: process.env.APPLE_CLIENT_ID,
      teamID: process.env.APPLE_TEAM_ID,
      keyID: process.env.APPLE_KEY_ID,
      privateKeyString: process.env.APPLE_PRIVATE_KEY,
      callbackURL: "/api/auth/apple/callback",
      scope: ["name", "email"],
      responseMode: "form_post",
      responseType: "code",
    }, async (accessToken, refreshToken, idToken, profile, done) => {
      try {
        const email = profile.email || idToken?.email;
        const appleId = profile.id || idToken?.sub;

        let user = await User.findOne({ appleId });
        if (!user && email) {
          user = await User.findOne({ email });
        }

        if (user) {
          user.appleId = appleId;
          if (profile.name) {
            user.firstName = user.firstName || profile.name?.firstName || '';
            user.lastName = user.lastName || profile.name?.lastName || '';
          }
          user.emailVerified = true;
          user.updatedAt = new Date();
          await user.save();
        } else {
          user = await User.create({
            id: crypto.randomUUID(),
            email,
            firstName: profile.name?.firstName || '',
            lastName: profile.name?.lastName || '',
            authProvider: 'apple',
            appleId,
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
          authProvider: obj.authProvider || 'apple',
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
        role: 'user',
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

      req.login(userObj, async (err) => {
        if (err) return res.status(500).json({ message: "Login failed after registration" });
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent'],
          status: 'success',
          sessionId: req.sessionID,
          tenantId: user.tenantId?.toString(),
          role: user.role,
        });

        try {
          const emailVerifSetting = await SystemSettings.findOne({ key: 'emailVerificationEnabled' });
          if (emailVerifSetting && emailVerifSetting.value === true) {
            const code = generateOTP();
            const expiry = new Date(Date.now() + 10 * 60 * 1000);
            user.emailVerificationCode = code;
            user.emailVerificationExpiry = expiry;
            await user.save();
            await sendVerificationEmail(user.email, code);
          }
        } catch (verifyErr) {
          console.error('Failed to send verification email after registration:', verifyErr);
        }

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
      const ipAddress = getClientIp(req);
      const userAgent = req.headers['user-agent'];
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !user.passwordHash) {
        trackLogin({
          userId: user?.id,
          email: email.toLowerCase(),
          ipAddress,
          userAgent,
          status: 'failed',
          failureReason: 'Invalid email or password',
        });
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'failed',
          failureReason: 'Invalid password',
          tenantId: user.tenantId?.toString(),
          role: user.role,
        });
        return res.status(401).json({ message: "Invalid email or password" });
      }

      if (user.twoFactorEnabled && user.twoFactorSecret) {
        const challengeToken = crypto.randomBytes(32).toString('hex');
        req.session.twoFAChallenge = {
          userId: user.id,
          token: challengeToken,
          expiresAt: Date.now() + 5 * 60 * 1000,
        };
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'pending_2fa',
          tenantId: user.tenantId?.toString(),
          role: user.role,
        });
        return res.status(200).json({ requires2FA: true, userId: user.id, challengeToken });
      }

      const userObj = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        authProvider: user.authProvider || 'email',
        emailVerified: user.emailVerified || false,
        twoFactorEnabled: user.twoFactorEnabled || false,
      };

      req.login(userObj, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'success',
          sessionId: req.sessionID,
          tenantId: user.tenantId?.toString(),
          role: user.role,
        });
        res.json(userObj);
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.get("/api/auth/providers", (req, res) => {
    res.json({
      google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      microsoft: !!(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET),
      apple: !!(process.env.APPLE_CLIENT_ID && process.env.APPLE_TEAM_ID && process.env.APPLE_KEY_ID && process.env.APPLE_PRIVATE_KEY),
    });
  });

  app.get("/api/auth/google", (req, res, next) => {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return res.redirect("/login?error=google_not_configured");
    }
    passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
  });

  app.get("/api/auth/google/callback", (req, res, next) => {
    passport.authenticate("google", async (err, user, info) => {
      const ipAddress = getClientIp(req);
      const userAgent = req.headers['user-agent'];
      if (err || !user) {
        trackLogin({
          email: 'unknown',
          ipAddress,
          userAgent,
          status: 'failed',
          failureReason: err?.message || 'Google authentication failed',
        });
        return res.redirect("/login?error=google_failed");
      }
      const fullUser = await User.findOne({ id: user.id });
      if (fullUser?.twoFactorEnabled && fullUser?.twoFactorSecret) {
        const challengeToken = crypto.randomBytes(32).toString('hex');
        req.session.twoFAChallenge = {
          userId: user.id,
          token: challengeToken,
          expiresAt: Date.now() + 5 * 60 * 1000,
        };
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'pending_2fa',
          tenantId: fullUser?.tenantId?.toString(),
          role: fullUser?.role,
        });
        return res.redirect(`/login?requires2fa=true&userId=${encodeURIComponent(user.id)}&challenge=${encodeURIComponent(challengeToken)}`);
      }
      req.login(user, async (loginErr) => {
        if (loginErr) {
          trackLogin({
            userId: user.id,
            email: user.email,
            ipAddress,
            userAgent,
            status: 'failed',
            failureReason: 'Session creation failed',
          });
          return res.redirect("/login?error=google_failed");
        }
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'success',
          sessionId: req.sessionID,
          tenantId: fullUser?.tenantId?.toString(),
          role: fullUser?.role,
        });
        return res.redirect("/");
      });
    })(req, res, next);
  });

  app.get("/api/auth/microsoft", (req, res, next) => {
    if (!process.env.MICROSOFT_CLIENT_ID || !process.env.MICROSOFT_CLIENT_SECRET) {
      return res.redirect("/login?error=microsoft_not_configured");
    }
    passport.authenticate("microsoft", { scope: ["user.read"] })(req, res, next);
  });

  app.get("/api/auth/microsoft/callback", (req, res, next) => {
    passport.authenticate("microsoft", async (err, user, info) => {
      const ipAddress = getClientIp(req);
      const userAgent = req.headers['user-agent'];
      if (err || !user) {
        trackLogin({
          email: 'unknown',
          ipAddress,
          userAgent,
          status: 'failed',
          failureReason: err?.message || 'Microsoft authentication failed',
        });
        return res.redirect("/login?error=microsoft_failed");
      }
      const fullUser = await User.findOne({ id: user.id });
      if (fullUser?.twoFactorEnabled && fullUser?.twoFactorSecret) {
        const challengeToken = crypto.randomBytes(32).toString('hex');
        req.session.twoFAChallenge = {
          userId: user.id,
          token: challengeToken,
          expiresAt: Date.now() + 5 * 60 * 1000,
        };
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'pending_2fa',
          tenantId: fullUser?.tenantId?.toString(),
          role: fullUser?.role,
        });
        return res.redirect(`/login?requires2fa=true&userId=${encodeURIComponent(user.id)}&challenge=${encodeURIComponent(challengeToken)}`);
      }
      req.login(user, async (loginErr) => {
        if (loginErr) {
          trackLogin({
            userId: user.id,
            email: user.email,
            ipAddress,
            userAgent,
            status: 'failed',
            failureReason: 'Session creation failed',
          });
          return res.redirect("/login?error=microsoft_failed");
        }
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'success',
          sessionId: req.sessionID,
          tenantId: fullUser?.tenantId?.toString(),
          role: fullUser?.role,
        });
        return res.redirect("/");
      });
    })(req, res, next);
  });

  app.get("/api/auth/apple", (req, res, next) => {
    if (!process.env.APPLE_CLIENT_ID || !process.env.APPLE_TEAM_ID || !process.env.APPLE_KEY_ID || !process.env.APPLE_PRIVATE_KEY) {
      return res.redirect("/login?error=apple_not_configured");
    }
    passport.authenticate("apple")(req, res, next);
  });

  app.post("/api/auth/apple/callback", (req, res, next) => {
    passport.authenticate("apple", async (err, user, info) => {
      const ipAddress = getClientIp(req);
      const userAgent = req.headers['user-agent'];
      if (err || !user) {
        trackLogin({
          email: 'unknown',
          ipAddress,
          userAgent,
          status: 'failed',
          failureReason: err?.message || 'Apple authentication failed',
        });
        return res.redirect("/login?error=apple_failed");
      }
      const fullUser = await User.findOne({ id: user.id });
      if (fullUser?.twoFactorEnabled && fullUser?.twoFactorSecret) {
        const challengeToken = crypto.randomBytes(32).toString('hex');
        req.session.twoFAChallenge = {
          userId: user.id,
          token: challengeToken,
          expiresAt: Date.now() + 5 * 60 * 1000,
        };
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'pending_2fa',
          tenantId: fullUser?.tenantId?.toString(),
          role: fullUser?.role,
        });
        return res.redirect(`/login?requires2fa=true&userId=${encodeURIComponent(user.id)}&challenge=${encodeURIComponent(challengeToken)}`);
      }
      req.login(user, async (loginErr) => {
        if (loginErr) {
          trackLogin({
            userId: user.id,
            email: user.email,
            ipAddress,
            userAgent,
            status: 'failed',
            failureReason: 'Session creation failed',
          });
          return res.redirect("/login?error=apple_failed");
        }
        trackLogin({
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          status: 'success',
          sessionId: req.sessionID,
          tenantId: fullUser?.tenantId?.toString(),
          role: fullUser?.role,
        });
        return res.redirect("/");
      });
    })(req, res, next);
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
