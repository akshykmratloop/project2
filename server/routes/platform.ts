import { WhitelabelPartner, User, Bot, Flow, Contact, AccessRole, Tenant, Conversation, Message, LoginActivity, AuditLog, SystemSettings } from "@shared/schema.js";
import { getAnalytics } from "../services/analyticsService.ts";
import mongoose from "mongoose";

function isSystemAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'SYSTEM_ADMIN') {
    return res.status(403).json({ message: 'System admin access required' });
  }
  if (req.session.isImpersonating) {
    return res.status(403).json({ message: 'Admin actions are not allowed while impersonating a user' });
  }
  next();
}

function isSuperAdmin(req, res, next) {
  if (!req.user || !['SYSTEM_ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Super admin access required' });
  }
  if (req.session.isImpersonating) {
    return res.status(403).json({ message: 'Admin actions are not allowed while impersonating a user' });
  }
  next();
}

function isAdmin(req, res, next) {
  if (!req.user || !['SYSTEM_ADMIN', 'SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  if (req.session.isImpersonating) {
    return res.status(403).json({ message: 'Admin actions are not allowed while impersonating a user' });
  }
  next();
}

async function seedDefaultSettings() {
  const defaults = [
    { key: 'emailVerificationEnabled', value: false },
    { key: 'phoneVerificationEnabled', value: false },
    { key: 'twoFactorEnabled', value: false }
  ];
  for (const { key, value } of defaults) {
    await SystemSettings.findOneAndUpdate(
      { key },
      { $setOnInsert: { key, value, updatedAt: new Date() } },
      { upsert: true }
    );
  }
}

export async function registerPlatformRoutes(app, isAuthenticated) {

  app.post('/api/system-admin/seed', isAuthenticated, async (req, res) => {
    try {
      const existingSystemAdmins = await User.countDocuments({ role: 'SYSTEM_ADMIN' });
      if (existingSystemAdmins > 0) {
        return res.status(403).json({ message: 'System admin already exists. Use the dashboard to promote additional users.' });
      }
      const user = await User.findOne({ id: req.user.id });
      if (!user) return res.status(404).json({ message: 'User not found' });
      user.role = 'SYSTEM_ADMIN';
      await user.save();
      await AuditLog.create({
        userId: req.user.id,
        email: user.email,
        action: 'SYSTEM_ADMIN_SEED',
        targetType: 'user',
        targetId: req.user.id,
        details: { message: 'First system admin created via seed endpoint' },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      res.json({ message: 'You are now a system admin', role: 'SYSTEM_ADMIN' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/system-admin/stats', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const [totalUsers, totalTenants, totalBots, totalFlows, totalContacts, totalConversations] = await Promise.all([
        User.countDocuments(),
        Tenant.countDocuments(),
        Bot.countDocuments(),
        Flow.countDocuments(),
        Contact.countDocuments(),
        Conversation.countDocuments()
      ]);
      const activeTenants = await Tenant.countDocuments({ isActive: true });
      const recentLogins = await LoginActivity.find().sort({ createdAt: -1 }).limit(10);
      const failedLogins24h = await LoginActivity.countDocuments({
        status: 'failed',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });
      const successLogins24h = await LoginActivity.countDocuments({
        status: 'success',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });
      const roleCounts = await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);
      const roleDistribution = {};
      roleCounts.forEach(r => { roleDistribution[r._id] = r.count; });
      res.json({
        totalUsers, totalTenants, activeTenants, totalBots, totalFlows, totalContacts, totalConversations,
        failedLogins24h, successLogins24h, roleDistribution, recentLogins
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/system-admin/users', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const search = (req.query.search as string) || '';
      const roleFilter = (req.query.role as string) || '';
      const query: any = {};
      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { id: { $regex: search, $options: 'i' } }
        ];
      }
      if (roleFilter) {
        query.role = roleFilter;
      }
      const total = await User.countDocuments(query);
      const users = await User.find(query)
        .select('-passwordHash -resetToken -resetTokenExpiry -twoFactorSecret -twoFactorBackupCodes -emailVerificationCode -emailVerificationExpiry -phoneVerificationCode -phoneVerificationExpiry')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      res.json({ users, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/system-admin/users/:userId', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const user = await User.findOne({ id: req.params.userId })
        .select('-passwordHash -resetToken -resetTokenExpiry -twoFactorSecret -twoFactorBackupCodes -emailVerificationCode -emailVerificationExpiry -phoneVerificationCode -phoneVerificationExpiry');
      if (!user) return res.status(404).json({ message: 'User not found' });
      const recentLogins = await LoginActivity.find({ userId: req.params.userId })
        .sort({ createdAt: -1 })
        .limit(20);
      const botCount = await Bot.countDocuments({ userId: req.params.userId });
      res.json({ user, recentLogins, botCount });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/system-admin/users/:userId/role', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const { role } = req.body;
      const validRoles = ['SYSTEM_ADMIN', 'SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN', 'CX_MANAGER', 'AGENT', 'ANALYST', 'user'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      if (req.params.userId === req.user.id && role !== 'SYSTEM_ADMIN') {
        return res.status(400).json({ message: 'Cannot demote yourself. Another System Admin must do this.' });
      }
      const user = await User.findOne({ id: req.params.userId });
      if (!user) return res.status(404).json({ message: 'User not found' });
      const previousRole = user.role;
      user.role = role;
      await user.save();
      await AuditLog.create({
        userId: req.user.id,
        email: req.user.email,
        action: 'USER_ROLE_CHANGE',
        targetType: 'user',
        targetId: req.params.userId,
        details: { newRole: role, previousRole },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      const result = user.toObject();
      delete result.passwordHash;
      delete result.resetToken;
      delete result.resetTokenExpiry;
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/system-admin/users/:userId/status', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      if (!['active', 'suspended'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status. Must be "active" or "suspended".' });
      }
      const update: any = {};
      if (status === 'suspended') {
        update.role = 'user';
        update.suspendedAt = new Date();
      } else {
        update.$unset = { suspendedAt: 1 };
      }
      const user = await User.findOneAndUpdate(
        { id: req.params.userId },
        status === 'suspended' ? { role: 'user', suspendedAt: new Date() } : { $unset: { suspendedAt: 1 } },
        { new: true }
      ).select('-passwordHash -resetToken -resetTokenExpiry');
      if (!user) return res.status(404).json({ message: 'User not found' });
      await AuditLog.create({
        userId: req.user.id,
        email: req.user.email,
        action: status === 'suspended' ? 'USER_SUSPENDED' : 'USER_ACTIVATED',
        targetType: 'user',
        targetId: req.params.userId,
        details: { status },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      res.json(user);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/system-admin/users/:userId/force-logout', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const targetUser = await User.findOne({ id: req.params.userId });
      if (!targetUser) return res.status(404).json({ message: 'User not found' });
      const escapedUserId = req.params.userId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const sessionsCollection = mongoose.connection.db.collection('sessions');
      const result = await sessionsCollection.deleteMany({
        session: { $regex: `"passport":\\{"user":"${escapedUserId}"\\}` }
      });
      await AuditLog.create({
        userId: req.user.id,
        email: req.user.email,
        action: 'USER_FORCE_LOGOUT',
        targetType: 'user',
        targetId: req.params.userId,
        details: { sessionsDestroyed: result.deletedCount, targetEmail: targetUser.email },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      res.json({ message: 'User has been logged out', sessionsDestroyed: result.deletedCount });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/users/:userId/force-logout', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const targetUser = await User.findOne({ id: req.params.userId });
      if (!targetUser) return res.status(404).json({ message: 'User not found' });
      const escapedUserId = req.params.userId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const sessionsCollection = mongoose.connection.db.collection('sessions');
      const result = await sessionsCollection.deleteMany({
        session: { $regex: `"passport":\\{"user":"${escapedUserId}"\\}` }
      });
      await AuditLog.create({
        userId: req.user.id,
        email: req.user.email,
        action: 'USER_FORCE_LOGOUT',
        targetType: 'user',
        targetId: req.params.userId,
        details: { sessionsDestroyed: result.deletedCount, targetEmail: targetUser.email },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      res.json({ message: 'User has been logged out', sessionsDestroyed: result.deletedCount });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/system-admin/tenants', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const tenants = await Tenant.find().sort({ createdAt: -1 });
      const enriched = await Promise.all(tenants.map(async (t) => {
        const [userCount, botCount, flowCount, contactCount] = await Promise.all([
          User.countDocuments({ tenantId: t._id }),
          Bot.countDocuments({ tenantId: t._id }),
          Flow.countDocuments({ tenantId: t._id }),
          Contact.countDocuments({ tenantId: t._id })
        ]);
        return { ...t.toObject(), userCount, botCount, flowCount, contactCount };
      }));
      res.json(enriched);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/system-admin/tenants/:tenantId/status', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const { isActive } = req.body;
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ message: 'isActive must be a boolean' });
      }
      const tenant = await Tenant.findByIdAndUpdate(
        req.params.tenantId,
        { isActive, updatedAt: new Date() },
        { new: true }
      );
      if (!tenant) return res.status(404).json({ message: 'Tenant not found' });
      await AuditLog.create({
        userId: req.user.id,
        email: req.user.email,
        action: isActive ? 'TENANT_ACTIVATED' : 'TENANT_SUSPENDED',
        targetType: 'tenant',
        targetId: req.params.tenantId,
        details: { isActive, tenantName: tenant.name },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      res.json(tenant);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/system-admin/login-activity', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const status = (req.query.status as string) || '';
      const search = (req.query.search as string) || '';
      const query: any = {};
      if (status) {
        query.status = status;
      }
      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { userId: { $regex: search, $options: 'i' } },
          { ipAddress: { $regex: search, $options: 'i' } }
        ];
      }
      const total = await LoginActivity.countDocuments(query);
      const activities = await LoginActivity.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      res.json({ activities, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/system-admin/audit-log', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const action = (req.query.action as string) || '';
      const search = (req.query.search as string) || '';
      const query: any = {};
      if (action) {
        query.action = action;
      }
      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { userId: { $regex: search, $options: 'i' } },
          { targetId: { $regex: search, $options: 'i' } }
        ];
      }
      const total = await AuditLog.countDocuments(query);
      const logs = await AuditLog.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      res.json({ logs, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/promote', isAuthenticated, async (req, res) => {
    try {
      const user = await User.findOne({ id: req.user.id });
      if (!user) return res.status(404).json({ message: 'User not found' });
      const adminCount = await User.countDocuments({ role: 'SUPER_ADMIN' });
      if (adminCount === 0) {
        user.role = 'SUPER_ADMIN';
        await user.save();
        return res.json({ message: 'You are now a super admin', role: 'SUPER_ADMIN' });
      }
      if (req.user.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ message: 'Only existing super admins can promote users' });
      }
      const { userId } = req.body;
      if (!userId) return res.status(400).json({ message: 'userId required' });
      const target = await User.findOne({ id: userId });
      if (!target) return res.status(404).json({ message: 'Target user not found' });
      target.role = 'SUPER_ADMIN';
      await target.save();
      res.json({ message: 'User promoted to super admin' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/me', isAuthenticated, async (req, res) => {
    try {
      const user = await User.findOne({ id: req.user.id }).select('role partnerId');
      res.json({ role: user?.role || 'ADMIN', partnerId: user?.partnerId || null });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/stats', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const [totalUsers, totalPartners, totalBots, totalFlows, totalContacts] = await Promise.all([
        User.countDocuments(),
        WhitelabelPartner.countDocuments(),
        Bot.countDocuments(),
        Flow.countDocuments(),
        Contact.countDocuments()
      ]);
      const activePartners = await WhitelabelPartner.countDocuments({ status: 'active' });
      const directUsers = await User.countDocuments({ partnerId: null });
      const partnerUsers = await User.countDocuments({ partnerId: { $ne: null } });
      const recentUsers = await User.find().sort({ createdAt: -1 }).limit(10).select('-passwordHash -resetToken');
      const recentPartners = await WhitelabelPartner.find().sort({ createdAt: -1 }).limit(10);
      res.json({
        totalUsers, totalPartners, activePartners, totalBots, totalFlows, totalContacts,
        directUsers, partnerUsers, recentUsers, recentPartners
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/partners', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const partners = await WhitelabelPartner.find().sort({ createdAt: -1 });
      const enriched = await Promise.all(partners.map(async (p) => {
        const userCount = await User.countDocuments({ partnerId: p._id });
        const botCount = await Bot.countDocuments({ userId: { $in: await User.find({ partnerId: p._id }).distinct('id') } });
        return { ...p.toObject(), userCount, botCount };
      }));
      res.json(enriched);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/partners', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const { name, slug, contactEmail, contactPhone, companyName, companyWebsite, ownerId } = req.body;
      if (!name || !slug) return res.status(400).json({ message: 'Name and slug are required' });
      const existing = await WhitelabelPartner.findOne({ slug });
      if (existing) return res.status(409).json({ message: 'Slug already taken' });
      const partner = await WhitelabelPartner.create({
        name, slug, ownerId: ownerId || req.user.id,
        contactEmail, contactPhone, companyName, companyWebsite,
        status: 'active'
      });
      if (ownerId && ownerId !== req.user.id) {
        await User.findOneAndUpdate({ id: ownerId }, { role: 'TENANT_OWNER', partnerId: partner._id });
      }
      res.status(201).json(partner);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/partners/:id', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const partner = await WhitelabelPartner.findById(req.params.id);
      if (!partner) return res.status(404).json({ message: 'Partner not found' });
      const users = await User.find({ partnerId: partner._id }).select('-passwordHash -resetToken');
      const userIds = users.map(u => u.id);
      const bots = await Bot.countDocuments({ userId: { $in: userIds } });
      const flows = await Flow.countDocuments({ botId: { $in: await Bot.find({ userId: { $in: userIds } }).distinct('_id') } });
      res.json({ ...partner.toObject(), users, botCount: bots, flowCount: flows });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/admin/partners/:id', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const partner = await WhitelabelPartner.findByIdAndUpdate(
        req.params.id,
        { ...req.body, updatedAt: new Date() },
        { new: true }
      );
      if (!partner) return res.status(404).json({ message: 'Partner not found' });
      res.json(partner);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete('/api/admin/partners/:id', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const partner = await WhitelabelPartner.findByIdAndDelete(req.params.id);
      if (!partner) return res.status(404).json({ message: 'Partner not found' });
      await User.updateMany({ partnerId: partner._id }, { $unset: { partnerId: 1 }, role: 'ADMIN' });
      res.json({ message: 'Partner deleted' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/customers', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const search = req.query.search || '';
      const startDate = req.query.startDate;
      const endDate = req.query.endDate;
      const query: any = { partnerId: null };
      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ];
      }
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate as string);
        if (endDate) {
          const end = new Date(endDate as string);
          end.setHours(23, 59, 59, 999);
          query.createdAt.$lte = end;
        }
      }
      const total = await User.countDocuments(query);
      const users = await User.find(query)
        .select('-passwordHash -resetToken -resetTokenExpiry -twoFactorSecret -twoFactorBackupCodes -emailVerificationCode -emailVerificationExpiry -phoneVerificationCode -phoneVerificationExpiry')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      const enriched = await Promise.all(users.map(async (u) => {
        const botCount = await Bot.countDocuments({ userId: u.id });
        return { ...u.toObject(), botCount };
      }));
      res.json({ users: enriched, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/customers/export', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const search = req.query.search || '';
      const startDate = req.query.startDate;
      const endDate = req.query.endDate;
      const query: any = { partnerId: null };
      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ];
      }
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate as string);
        if (endDate) {
          const end = new Date(endDate as string);
          end.setHours(23, 59, 59, 999);
          query.createdAt.$lte = end;
        }
      }
      const users = await User.find(query)
        .select('-passwordHash -resetToken -resetTokenExpiry -twoFactorSecret -twoFactorBackupCodes -emailVerificationCode -emailVerificationExpiry -phoneVerificationCode -phoneVerificationExpiry')
        .sort({ createdAt: -1 });
      const sanitize = (v: any) => {
        let s = String(v).replace(/"/g, '""');
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s}"`;
      };
      const csvHeader = 'ID,Email,First Name,Last Name,Role,Auth Provider,Email Verified,Phone Verified,2FA Enabled,Phone,Created At\n';
      const csvRows = users.map(u => {
        return [
          u.id, u.email, u.firstName || '', u.lastName || '', u.role || 'user',
          u.authProvider || 'email', u.emailVerified ? 'Yes' : 'No',
          u.phoneVerified ? 'Yes' : 'No', u.twoFactorEnabled ? 'Yes' : 'No',
          u.phone || '', u.createdAt ? new Date(u.createdAt).toISOString() : ''
        ].map(sanitize).join(',');
      }).join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="users_export_${new Date().toISOString().slice(0,10)}.csv"`);
      res.send(csvHeader + csvRows);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/customers/import', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const { csvData } = req.body;
      if (!csvData || typeof csvData !== 'string') {
        return res.status(400).json({ message: 'CSV data is required' });
      }
      const lines = csvData.split('\n').filter(l => l.trim());
      if (lines.length < 2) return res.status(400).json({ message: 'CSV must have a header and at least one data row' });
      const header = lines[0].toLowerCase();
      const emailIdx = header.split(',').findIndex(h => h.replace(/"/g, '').trim() === 'email');
      const firstNameIdx = header.split(',').findIndex(h => h.replace(/"/g, '').trim().includes('first'));
      const lastNameIdx = header.split(',').findIndex(h => h.replace(/"/g, '').trim().includes('last'));
      const roleIdx = header.split(',').findIndex(h => h.replace(/"/g, '').trim() === 'role');
      const phoneIdx = header.split(',').findIndex(h => h.replace(/"/g, '').trim() === 'phone');
      if (emailIdx === -1) return res.status(400).json({ message: 'CSV must have an "Email" column' });
      const results = { created: 0, skipped: 0, errors: [] as string[] };
      const { v4: uuidv4 } = await import('uuid');
      const parseCSVRow = (row: string): string[] => {
        const cols: string[] = [];
        let current = '';
        let inQuotes = false;
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (inQuotes) {
            if (ch === '"' && row[c + 1] === '"') { current += '"'; c++; }
            else if (ch === '"') { inQuotes = false; }
            else { current += ch; }
          } else {
            if (ch === '"') { inQuotes = true; }
            else if (ch === ',') { cols.push(current.trim()); current = ''; }
            else { current += ch; }
          }
        }
        cols.push(current.trim());
        return cols;
      };
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCSVRow(lines[i]);
        const email = cols[emailIdx];
        if (!email) { results.skipped++; continue; }
        const existing = await User.findOne({ email });
        if (existing) { results.skipped++; continue; }
        try {
          await User.create({
            id: uuidv4(),
            email,
            firstName: firstNameIdx >= 0 ? cols[firstNameIdx] : '',
            lastName: lastNameIdx >= 0 ? cols[lastNameIdx] : '',
            role: roleIdx >= 0 ? cols[roleIdx] : 'user',
            phone: phoneIdx >= 0 ? cols[phoneIdx] : undefined,
            authProvider: 'email',
            partnerId: null
          });
          results.created++;
        } catch (e) {
          results.errors.push(`Row ${i + 1}: ${e.message}`);
        }
      }
      res.json(results);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/users/:userId/activity', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const startDate = req.query.startDate;
      const endDate = req.query.endDate;
      const targetUser = await User.findOne({ id: userId }).select('id email firstName lastName');
      if (!targetUser) return res.status(404).json({ message: 'User not found' });
      const dateFilter: any = {};
      if (startDate || endDate) {
        dateFilter.createdAt = {};
        if (startDate) dateFilter.createdAt.$gte = new Date(startDate as string);
        if (endDate) {
          const end = new Date(endDate as string);
          end.setHours(23, 59, 59, 999);
          dateFilter.createdAt.$lte = end;
        }
      }
      const [auditLogs, loginActivity, totalAudit, totalLogin] = await Promise.all([
        AuditLog.find({ userId, ...dateFilter }).sort({ createdAt: -1 }),
        LoginActivity.find({ userId, ...dateFilter }).sort({ createdAt: -1 }),
        AuditLog.countDocuments({ userId, ...dateFilter }),
        LoginActivity.countDocuments({ userId, ...dateFilter })
      ]);
      const combined = [...auditLogs.map(a => ({ ...a.toObject(), type: 'action' })),
                         ...loginActivity.map(l => ({ ...l.toObject(), type: 'login' }))]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      const total = combined.length;
      const paged = combined.slice((page - 1) * limit, page * limit);
      res.json({
        user: targetUser,
        activity: paged,
        total,
        page,
        pages: Math.ceil(total / limit)
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/users/:userId/activity/export', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const startDate = req.query.startDate;
      const endDate = req.query.endDate;
      const dateFilter: any = {};
      if (startDate || endDate) {
        dateFilter.createdAt = {};
        if (startDate) dateFilter.createdAt.$gte = new Date(startDate as string);
        if (endDate) {
          const end = new Date(endDate as string);
          end.setHours(23, 59, 59, 999);
          dateFilter.createdAt.$lte = end;
        }
      }
      const [auditLogs, loginActivity] = await Promise.all([
        AuditLog.find({ userId, ...dateFilter }).sort({ createdAt: -1 }),
        LoginActivity.find({ userId, ...dateFilter }).sort({ createdAt: -1 })
      ]);
      const sanitize = (v: any) => {
        let s = String(v).replace(/"/g, '""');
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s}"`;
      };
      const csvHeader = 'Type,Action/Status,Email,IP Address,Details,Timestamp\n';
      const auditRows = auditLogs.map(a => {
        return [
          'Action', a.action, a.email || '', a.ipAddress || '',
          JSON.stringify(a.details || {}),
          a.createdAt ? new Date(a.createdAt).toISOString() : ''
        ].map(sanitize).join(',');
      });
      const loginRows = loginActivity.map(l => {
        return [
          'Login', l.status, l.email || '', l.ipAddress || '',
          l.userAgent || '',
          l.createdAt ? new Date(l.createdAt).toISOString() : ''
        ].map(sanitize).join(',');
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="user_activity_${userId}_${new Date().toISOString().slice(0,10)}.csv"`);
      res.send(csvHeader + [...auditRows, ...loginRows].join('\n'));
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/impersonate/:userId', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const targetUser = await User.findOne({ id: req.params.userId });
      if (!targetUser) return res.status(404).json({ message: 'User not found' });
      if (req.params.userId === req.user.id) return res.status(400).json({ message: 'Cannot impersonate yourself' });
      const privilegedRoles = ['SYSTEM_ADMIN', 'SUPER_ADMIN'];
      if (privilegedRoles.includes(targetUser.role)) {
        return res.status(403).json({ message: 'Cannot impersonate admin or system admin accounts' });
      }
      req.session.originalAdminId = req.user.id;
      req.session.isImpersonating = true;
      await AuditLog.create({
        userId: req.user.id,
        email: req.user.email,
        action: 'USER_IMPERSONATE_START',
        targetType: 'user',
        targetId: req.params.userId,
        details: { targetEmail: targetUser.email },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      await new Promise<void>((resolve, reject) => {
        req.login(targetUser, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
      res.json({ message: 'Now impersonating user', user: { id: targetUser.id, email: targetUser.email, firstName: targetUser.firstName, lastName: targetUser.lastName } });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/stop-impersonation', isAuthenticated, async (req, res) => {
    try {
      if (!req.session.isImpersonating || !req.session.originalAdminId) {
        return res.status(400).json({ message: 'Not currently impersonating' });
      }
      const originalAdmin = await User.findOne({ id: req.session.originalAdminId });
      if (!originalAdmin) return res.status(500).json({ message: 'Original admin account not found' });
      await AuditLog.create({
        userId: req.session.originalAdminId,
        email: originalAdmin.email,
        action: 'USER_IMPERSONATE_STOP',
        targetType: 'user',
        targetId: req.user.id,
        details: { targetEmail: req.user.email },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      delete req.session.isImpersonating;
      delete req.session.originalAdminId;
      await new Promise<void>((resolve, reject) => {
        req.login(originalAdmin, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
      res.json({ message: 'Returned to admin account', user: { id: originalAdmin.id, email: originalAdmin.email } });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/admin/users/:userId/assign-partner', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const { partnerId, role } = req.body;
      const user = await User.findOneAndUpdate(
        { id: req.params.userId },
        { partnerId: partnerId || null, role: role || 'ADMIN' },
        { new: true }
      ).select('-passwordHash -resetToken');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json(user);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/admin/users/:userId/role', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const { role } = req.body;
      const allowedRoles = ['SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN', 'CX_MANAGER', 'AGENT', 'ANALYST', 'user'];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({ message: 'Invalid role. SYSTEM_ADMIN can only be assigned via System Admin dashboard.' });
      }
      const target = await User.findOne({ id: req.params.userId });
      if (!target) return res.status(404).json({ message: 'User not found' });
      if (target.role === 'SYSTEM_ADMIN') {
        return res.status(403).json({ message: 'Cannot modify a System Admin user from this endpoint' });
      }
      target.role = role;
      await target.save();
      const result = target.toObject();
      delete result.passwordHash;
      delete result.resetToken;
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/access-roles', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const roles = await AccessRole.find().sort({ isSystem: -1, name: 1 });
      res.json(roles);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/access-roles/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const role = await AccessRole.findById(req.params.id);
      if (!role) return res.status(404).json({ message: 'Role not found' });
      res.json(role);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/access-roles', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { name, description, permissions } = req.body;
      if (!name) return res.status(400).json({ message: 'Role name is required' });
      const existing = await AccessRole.findOne({ name });
      if (existing) return res.status(409).json({ message: 'A role with this name already exists' });
      const role = new AccessRole({
        name,
        description: description || '',
        permissions: permissions || {},
        createdBy: req.user.id
      });
      await role.save();
      res.status(201).json(role);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put('/api/access-roles/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const role = await AccessRole.findById(req.params.id);
      if (!role) return res.status(404).json({ message: 'Role not found' });
      if (role.isSystem) return res.status(403).json({ message: 'System roles cannot be modified' });
      const { name, description, permissions } = req.body;
      if (name) role.name = name;
      if (description !== undefined) role.description = description;
      if (permissions) role.permissions = permissions;
      role.updatedAt = new Date();
      await role.save();
      res.json(role);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete('/api/access-roles/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const role = await AccessRole.findById(req.params.id);
      if (!role) return res.status(404).json({ message: 'Role not found' });
      if (role.isSystem) return res.status(403).json({ message: 'System roles cannot be deleted' });
      await User.updateMany({ assignedRoleId: role._id }, { $unset: { assignedRoleId: 1 } });
      await AccessRole.findByIdAndDelete(req.params.id);
      res.json({ message: 'Role deleted' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put('/api/users/:userId/role', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { roleId } = req.body;
      const update = roleId ? { assignedRoleId: roleId } : { $unset: { assignedRoleId: 1 } };
      const user = await User.findOneAndUpdate(
        { id: req.params.userId },
        update,
        { new: true }
      ).select('-passwordHash -resetToken').populate('assignedRoleId');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json(user);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await User.find()
        .select('-passwordHash -resetToken')
        .populate('assignedRoleId')
        .sort({ createdAt: -1 });
      res.json(users);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/platform/tenants', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const tenants = await Tenant.find().sort({ createdAt: -1 });
      const enriched = await Promise.all(tenants.map(async (t) => {
        const [userCount, botCount, flowCount, contactCount, conversationCount] = await Promise.all([
          User.countDocuments({ tenantId: t._id }),
          Bot.countDocuments({ tenantId: t._id }),
          Flow.countDocuments({ tenantId: t._id }),
          Contact.countDocuments({ tenantId: t._id }),
          Conversation.countDocuments({ tenantId: t._id })
        ]);
        return { ...t.toObject(), userCount, botCount, flowCount, contactCount, conversationCount };
      }));
      res.json(enriched);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/platform/usage', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const tenants = await Tenant.find().sort({ createdAt: -1 });
      const usage = await Promise.all(tenants.map(async (t) => {
        const [users, bots, flows, contacts, conversations, messages] = await Promise.all([
          User.countDocuments({ tenantId: t._id }),
          Bot.countDocuments({ tenantId: t._id }),
          Flow.countDocuments({ tenantId: t._id }),
          Contact.countDocuments({ tenantId: t._id }),
          Conversation.countDocuments({ tenantId: t._id }),
          Message.countDocuments({ tenantId: t._id })
        ]);
        return {
          tenantId: t._id,
          tenantName: t.name,
          plan: t.plan,
          isActive: t.isActive,
          usageLimits: t.usageLimits,
          current: { users, bots, flows, contacts, conversations, messages }
        };
      }));
      const totals = {
        totalUsers: await User.countDocuments(),
        totalBots: await Bot.countDocuments(),
        totalFlows: await Flow.countDocuments(),
        totalContacts: await Contact.countDocuments(),
        totalConversations: await Conversation.countDocuments(),
        totalMessages: await Message.countDocuments()
      };
      res.json({ tenants: usage, totals });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/platform/revenue', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const tenants = await Tenant.find().sort({ createdAt: -1 });
      const planCounts = {};
      tenants.forEach(t => {
        const plan = t.plan || 'basic';
        planCounts[plan] = (planCounts[plan] || 0) + 1;
      });
      const revenue = tenants.map(t => ({
        tenantId: t._id,
        tenantName: t.name,
        plan: t.plan,
        isActive: t.isActive,
        createdAt: t.createdAt
      }));
      res.json({
        totalTenants: tenants.length,
        activeTenants: tenants.filter(t => t.isActive).length,
        planDistribution: planCounts,
        tenants: revenue
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/platform/ai-usage', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const tenants = await Tenant.find().sort({ createdAt: -1 });
      const aiUsage = await Promise.all(tenants.map(async (t) => {
        const conversations = await Conversation.countDocuments({ tenantId: t._id });
        const messages = await Message.countDocuments({ tenantId: t._id });
        const aiMessages = await Message.countDocuments({ tenantId: t._id, role: 'assistant' });
        return {
          tenantId: t._id,
          tenantName: t.name,
          plan: t.plan,
          totalConversations: conversations,
          totalMessages: messages,
          aiMessages,
          humanMessages: messages - aiMessages
        };
      }));
      const totals = {
        totalConversations: aiUsage.reduce((sum, t) => sum + t.totalConversations, 0),
        totalMessages: aiUsage.reduce((sum, t) => sum + t.totalMessages, 0),
        totalAiMessages: aiUsage.reduce((sum, t) => sum + t.aiMessages, 0),
        totalHumanMessages: aiUsage.reduce((sum, t) => sum + t.humanMessages, 0)
      };
      res.json({ tenants: aiUsage, totals });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/platform/analytics/:tenantId', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const { tenantId } = req.params;
      const dateFrom = req.query.from ? new Date(req.query.from as string) : undefined;
      const dateTo = req.query.to ? new Date(req.query.to as string) : undefined;
      const analytics = await getAnalytics(tenantId, dateFrom, dateTo);
      res.json(analytics);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/analytics', isAuthenticated, async (req, res) => {
    try {
      if (!req.tenantId) return res.status(400).json({ message: 'Tenant context required' });
      const dateFrom = req.query.from ? new Date(req.query.from as string) : undefined;
      const dateTo = req.query.to ? new Date(req.query.to as string) : undefined;
      const analytics = await getAnalytics(req.tenantId, dateFrom, dateTo);
      res.json(analytics);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/system-admin/settings', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const settings = await SystemSettings.find();
      const result: Record<string, any> = {};
      settings.forEach(s => {
        result[s.key] = s.value;
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/system-admin/settings', isAuthenticated, isSystemAdmin, async (req, res) => {
    try {
      const { key, value } = req.body;
      if (!key || value === undefined) {
        return res.status(400).json({ message: 'key and value are required' });
      }
      const validKeys = ['emailVerificationEnabled', 'phoneVerificationEnabled', 'twoFactorEnabled'];
      if (!validKeys.includes(key)) {
        return res.status(400).json({ message: `Invalid setting key. Valid keys: ${validKeys.join(', ')}` });
      }
      const setting = await SystemSettings.findOneAndUpdate(
        { key },
        { value, updatedBy: req.user.id, updatedAt: new Date() },
        { new: true, upsert: true }
      );
      await AuditLog.create({
        userId: req.user.id,
        email: req.user.email,
        action: 'SYSTEM_SETTING_CHANGED',
        targetType: 'system_setting',
        targetId: key,
        details: { key, value },
        ipAddress: req.headers['x-forwarded-for'] || req.ip
      });
      res.json(setting);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/auth/settings', isAuthenticated, async (req, res) => {
    try {
      const settings = await SystemSettings.find({
        key: { $in: ['emailVerificationEnabled', 'phoneVerificationEnabled', 'twoFactorEnabled'] }
      });
      const result: Record<string, boolean> = {
        emailVerificationEnabled: false,
        phoneVerificationEnabled: false,
        twoFactorEnabled: false
      };
      settings.forEach(s => {
        result[s.key] = !!s.value;
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  await seedDefaultSettings();
}
