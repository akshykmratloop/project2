import { Contact, CrmIntegration, CrmSyncLog, Bot } from "@shared/schema.js";
import crypto from "crypto";

function isAdmin(req, res, next) {
  if (!req.user || !['SYSTEM_ADMIN', 'SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Admin access required to manage CRM integration' });
  }
  next();
}

function getTenantId(req) {
  return req.user.tenantId || 'default';
}

async function getTenantBotIds(tenantId: string) {
  const bots = await Bot.find({ tenantId }).select('_id');
  return bots.map(b => b._id);
}

export async function registerCrmRoutes(app, isAuthenticated) {

  app.get('/api/crm/config', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const config = await CrmIntegration.findOne({ tenantId: getTenantId(req) });
      if (!config) return res.json(null);
      res.json({
        ...config.toObject(),
        apiKey: config.apiKey ? '••••••••' + config.apiKey.slice(-4) : ''
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put('/api/crm/config', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { crmAppUrl, apiKey, syncEnabled, syncDirection } = req.body;
      if (!crmAppUrl) return res.status(400).json({ message: 'CRM App URL is required' });

      const tenantId = getTenantId(req);
      const existing = await CrmIntegration.findOne({ tenantId });

      const updateData: any = {
        crmAppUrl: crmAppUrl.replace(/\/+$/, ''),
        syncEnabled: syncEnabled !== false,
        syncDirection: syncDirection || 'bidirectional',
        updatedAt: new Date()
      };

      if (apiKey && !apiKey.startsWith('••')) {
        updateData.apiKey = apiKey;
      }

      if (existing) {
        await CrmIntegration.updateOne({ tenantId }, { $set: updateData });
        const updated = await CrmIntegration.findOne({ tenantId });
        res.json({
          ...updated.toObject(),
          apiKey: updated.apiKey ? '••••••••' + updated.apiKey.slice(-4) : ''
        });
      } else {
        const inboundApiKey = 'cbx_' + crypto.randomBytes(24).toString('hex');
        const config = await CrmIntegration.create({
          tenantId,
          ...updateData,
          apiKey: apiKey || '',
          inboundApiKey
        });
        res.json({
          ...config.toObject(),
          apiKey: config.apiKey ? '••••••••' + config.apiKey.slice(-4) : ''
        });
      }
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/crm/inbound-key', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const config = await CrmIntegration.findOne({ tenantId: getTenantId(req) });
      if (!config) return res.status(404).json({ message: 'CRM integration not configured' });
      res.json({ inboundApiKey: config.inboundApiKey });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/crm/sync/incoming', async (req, res) => {
    try {
      const apiKey = req.headers['x-api-key'] as string;
      if (!apiKey) return res.status(401).json({ message: 'API key required' });

      const config = await CrmIntegration.findOne({ inboundApiKey: apiKey });
      if (!config) return res.status(401).json({ message: 'Invalid API key' });
      if (!config.syncEnabled) return res.status(403).json({ message: 'Sync is disabled' });
      if (config.syncDirection === 'push') return res.status(403).json({ message: 'Integration is set to push-only' });

      const { contacts } = req.body;
      if (!Array.isArray(contacts)) return res.status(400).json({ message: 'contacts array required' });

      const tenantBotIds = await getTenantBotIds(config.tenantId);
      const tenantScope = tenantBotIds.length > 0 ? { botId: { $in: tenantBotIds } } : {};

      const results = { created: 0, updated: 0, skipped: 0, errors: [] as string[] };

      for (const c of contacts) {
        try {
          if (!c.email && !c.externalCrmId) {
            results.skipped++;
            await CrmSyncLog.create({
              tenantId: config.tenantId, direction: 'pull', externalCrmId: c.externalCrmId,
              status: 'skipped', action: 'skip', contactEmail: c.email, contactName: c.displayName,
            });
            continue;
          }

          let existing = null;
          if (c.externalCrmId) {
            existing = await Contact.findOne({ externalCrmId: c.externalCrmId, ...tenantScope });
          }
          if (!existing && c.email) {
            existing = await Contact.findOne({ email: c.email, ...tenantScope });
          }

          if (existing) {
            const incomingTime = c.updatedAt ? new Date(c.updatedAt).getTime() : Date.now();
            const localTime = existing.updatedAt ? new Date(existing.updatedAt).getTime() : 0;

            if (incomingTime >= localTime) {
              await Contact.updateOne({ _id: existing._id }, {
                $set: {
                  displayName: c.displayName || existing.displayName,
                  email: c.email || existing.email,
                  phone: c.phone || existing.phone,
                  externalCrmId: c.externalCrmId || existing.externalCrmId,
                  crmSyncStatus: 'synced',
                  crmLastSyncedAt: new Date(),
                  updatedAt: new Date()
                }
              });
              results.updated++;
              await CrmSyncLog.create({
                tenantId: config.tenantId, direction: 'pull', contactId: existing._id,
                externalCrmId: c.externalCrmId, status: 'success', action: 'update',
                contactEmail: c.email, contactName: c.displayName,
              });
            } else {
              results.skipped++;
              await CrmSyncLog.create({
                tenantId: config.tenantId, direction: 'pull', contactId: existing._id,
                externalCrmId: c.externalCrmId, status: 'skipped', action: 'skip',
                contactEmail: c.email, contactName: c.displayName,
              });
            }
          } else {
            const defaultBotId = tenantBotIds.length > 0 ? tenantBotIds[0] : undefined;
            const contactData: any = {
              displayName: c.displayName || c.email,
              email: c.email,
              phone: c.phone,
              externalCrmId: c.externalCrmId,
              customFields: c.customFields || {},
              tags: c.tags || [],
              status: 'active',
              crmSyncStatus: 'synced',
              crmLastSyncedAt: new Date()
            };
            if (defaultBotId) contactData.botId = defaultBotId;

            const newContact = await Contact.create(contactData);
            results.created++;
            await CrmSyncLog.create({
              tenantId: config.tenantId, direction: 'pull', contactId: newContact._id,
              externalCrmId: c.externalCrmId, status: 'success', action: 'create',
              contactEmail: c.email, contactName: c.displayName,
            });
          }
        } catch (e) {
          results.errors.push(`${c.email || c.externalCrmId}: ${e.message}`);
        }
      }

      await CrmIntegration.updateOne({ _id: config._id }, { $set: { lastSyncAt: new Date() } });
      res.json(results);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/crm/sync/push/:contactId', isAuthenticated, async (req, res) => {
    try {
      const tenantId = getTenantId(req);
      const config = await CrmIntegration.findOne({ tenantId });
      if (!config) return res.status(400).json({ message: 'CRM integration not configured' });
      if (!config.syncEnabled) return res.status(403).json({ message: 'Sync is disabled' });
      if (config.syncDirection === 'pull') return res.status(403).json({ message: 'Integration is set to pull-only' });

      const tenantBotIds = await getTenantBotIds(tenantId);
      const contact = await Contact.findOne({
        _id: req.params.contactId,
        ...(tenantBotIds.length > 0 ? { botId: { $in: tenantBotIds } } : {})
      });
      if (!contact) return res.status(404).json({ message: 'Contact not found' });

      const payload = {
        contacts: [{
          externalCrmId: contact.externalCrmId || contact._id.toString(),
          displayName: contact.displayName,
          email: contact.email,
          phone: contact.phone,
          customFields: contact.customFields,
          tags: contact.tags,
          status: contact.status,
          updatedAt: contact.updatedAt
        }]
      };

      const response = await fetch(`${config.crmAppUrl}/api/crm/sync/incoming`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': config.apiKey
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errText = await response.text();
        await Contact.updateOne({ _id: contact._id }, { $set: { crmSyncStatus: 'failed' } });
        await CrmSyncLog.create({
          tenantId, direction: 'push', contactId: contact._id,
          status: 'failed', action: 'update', errorMessage: errText,
          contactEmail: contact.email, contactName: contact.displayName,
        });
        return res.status(502).json({ message: 'Failed to push to CRM: ' + errText });
      }

      const result = await response.json();
      await Contact.updateOne({ _id: contact._id }, {
        $set: { crmSyncStatus: 'synced', crmLastSyncedAt: new Date() }
      });
      await CrmSyncLog.create({
        tenantId, direction: 'push', contactId: contact._id,
        status: 'success', action: 'update',
        contactEmail: contact.email, contactName: contact.displayName,
      });

      res.json({ message: 'Contact pushed to CRM', result });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/crm/sync/bulk', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const tenantId = getTenantId(req);
      const config = await CrmIntegration.findOne({ tenantId });
      if (!config) return res.status(400).json({ message: 'CRM integration not configured' });
      if (!config.syncEnabled) return res.status(403).json({ message: 'Sync is disabled' });

      const tenantBotIds = await getTenantBotIds(tenantId);
      const tenantScope = tenantBotIds.length > 0 ? { botId: { $in: tenantBotIds } } : {};
      const results = { pushed: 0, pulled: 0, errors: [] as string[] };

      if (config.syncDirection !== 'pull') {
        const contacts = await Contact.find({
          ...tenantScope,
          $or: [
            { crmSyncStatus: { $in: ['not_synced', 'pending', 'failed'] } },
            { crmSyncStatus: { $exists: false } }
          ]
        }).limit(500);

        if (contacts.length > 0) {
          const payload = {
            contacts: contacts.map(c => ({
              externalCrmId: c.externalCrmId || c._id.toString(),
              displayName: c.displayName,
              email: c.email,
              phone: c.phone,
              customFields: c.customFields,
              tags: c.tags,
              status: c.status,
              updatedAt: c.updatedAt
            }))
          };

          try {
            const response = await fetch(`${config.crmAppUrl}/api/crm/sync/incoming`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-API-Key': config.apiKey },
              body: JSON.stringify(payload)
            });

            if (response.ok) {
              const ids = contacts.map(c => c._id);
              await Contact.updateMany({ _id: { $in: ids } }, {
                $set: { crmSyncStatus: 'synced', crmLastSyncedAt: new Date() }
              });
              results.pushed = contacts.length;
            } else {
              results.errors.push('Push failed: ' + await response.text());
            }
          } catch (e) {
            results.errors.push('Push error: ' + e.message);
          }
        }
      }

      if (config.syncDirection !== 'push') {
        try {
          const pullResponse = await fetch(`${config.crmAppUrl}/api/crm/contacts/export`, {
            method: 'GET',
            headers: { 'X-API-Key': config.apiKey }
          });

          if (pullResponse.ok) {
            const pullData = await pullResponse.json();
            if (Array.isArray(pullData?.contacts)) {
              for (const c of pullData.contacts) {
                try {
                  let existing = null;
                  if (c.externalCrmId) existing = await Contact.findOne({ externalCrmId: c.externalCrmId, ...tenantScope });
                  if (!existing && c.email) existing = await Contact.findOne({ email: c.email, ...tenantScope });

                  if (existing) {
                    const incomingTime = c.updatedAt ? new Date(c.updatedAt).getTime() : Date.now();
                    const localTime = existing.updatedAt ? new Date(existing.updatedAt).getTime() : 0;
                    if (incomingTime >= localTime) {
                      await Contact.updateOne({ _id: existing._id }, {
                        $set: {
                          displayName: c.displayName || existing.displayName,
                          email: c.email || existing.email,
                          phone: c.phone || existing.phone,
                          externalCrmId: c.externalCrmId || existing.externalCrmId,
                          crmSyncStatus: 'synced', crmLastSyncedAt: new Date(), updatedAt: new Date()
                        }
                      });
                      results.pulled++;
                    }
                  } else if (c.email || c.externalCrmId) {
                    const defaultBotId = tenantBotIds.length > 0 ? tenantBotIds[0] : undefined;
                    const contactData: any = {
                      displayName: c.displayName || c.email,
                      email: c.email, phone: c.phone,
                      externalCrmId: c.externalCrmId,
                      status: 'active', crmSyncStatus: 'synced', crmLastSyncedAt: new Date()
                    };
                    if (defaultBotId) contactData.botId = defaultBotId;
                    await Contact.create(contactData);
                    results.pulled++;
                  }
                } catch (e) {
                  results.errors.push(`Pull ${c.email}: ${e.message}`);
                }
              }
            }
          }
        } catch (e) {
          results.errors.push('Pull not available: CRM does not expose export endpoint');
        }
      }

      await CrmIntegration.updateOne({ _id: config._id }, { $set: { lastSyncAt: new Date() } });
      res.json(results);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/crm/sync/status', isAuthenticated, async (req, res) => {
    try {
      const tenantId = getTenantId(req);
      const tenantBotIds = await getTenantBotIds(tenantId);
      const tenantScope = tenantBotIds.length > 0 ? { botId: { $in: tenantBotIds } } : {};
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const [logs, total, syncedCount, pendingCount, failedCount, notSyncedCount] = await Promise.all([
        CrmSyncLog.find({ tenantId }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
        CrmSyncLog.countDocuments({ tenantId }),
        Contact.countDocuments({ crmSyncStatus: 'synced', ...tenantScope }),
        Contact.countDocuments({ crmSyncStatus: 'pending', ...tenantScope }),
        Contact.countDocuments({ crmSyncStatus: 'failed', ...tenantScope }),
        Contact.countDocuments({ $or: [{ crmSyncStatus: 'not_synced' }, { crmSyncStatus: { $exists: false } }], ...tenantScope })
      ]);

      const config = await CrmIntegration.findOne({ tenantId });

      res.json({
        logs,
        total,
        page,
        pages: Math.ceil(total / limit),
        stats: { synced: syncedCount, pending: pendingCount, failed: failedCount, notSynced: notSyncedCount },
        lastSyncAt: config?.lastSyncAt || null
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/crm/contacts', isAuthenticated, async (req, res) => {
    try {
      const tenantId = getTenantId(req);
      const tenantBotIds = await getTenantBotIds(tenantId);
      const tenantScope = tenantBotIds.length > 0 ? { botId: { $in: tenantBotIds } } : {};
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const search = req.query.search || '';
      const syncFilter = req.query.syncStatus || '';

      const query: any = { ...tenantScope };
      if (search) {
        query.$and = query.$and || [];
        query.$and.push({
          $or: [
            { displayName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } }
          ]
        });
      }
      if (syncFilter) {
        if (syncFilter === 'not_synced') {
          query.$and = query.$and || [];
          query.$and.push({ $or: [{ crmSyncStatus: 'not_synced' }, { crmSyncStatus: { $exists: false } }] });
        } else {
          query.crmSyncStatus = syncFilter;
        }
      }

      const [contacts, total] = await Promise.all([
        Contact.find(query).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
        Contact.countDocuments(query)
      ]);

      res.json({ contacts, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });
}
