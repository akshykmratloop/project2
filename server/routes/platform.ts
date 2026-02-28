import { WhitelabelPartner, User, Bot, Flow, Contact, AccessRole, Tenant, Conversation, Message } from "@shared/schema.js";
import { getAnalytics } from "../services/analyticsService.ts";

function isSuperAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Super admin access required' });
  }
  next();
}

function isAdmin(req, res, next) {
  if (!req.user || !['SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}

export function registerPlatformRoutes(app, isAuthenticated) {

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
      const query = { partnerId: null };
      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ];
      }
      const total = await User.countDocuments(query);
      const users = await User.find(query)
        .select('-passwordHash -resetToken')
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
      if (!['SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN', 'CX_MANAGER', 'AGENT', 'ANALYST'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      const user = await User.findOneAndUpdate(
        { id: req.params.userId },
        { role },
        { new: true }
      ).select('-passwordHash -resetToken');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json(user);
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
}
