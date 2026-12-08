import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  AdminUser,
  Company,
  Lead,
  LinkLog,
  Notification,
  TrackingLink,
  WhatsappLog,
  WorkspaceSettings,
} from './models/Models.js';

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/xeedesign';
const JWT_SECRET = process.env.JWT_SECRET || 'xeedesign_super_secret_change_me';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

async function ensureDefaults() {
  const existingAdmin = await AdminUser.findOne({ email: 'admin@xeedesign.com' });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('xeedesign123', 10);
    await AdminUser.create({
      id: 'user-admin-1',
      name: 'Xeedesign Admin',
      email: 'admin@xeedesign.com',
      passwordHash,
      role: 'Admin',
      createdAt: new Date().toISOString().slice(0, 10),
    });
  }

  const settings = await WorkspaceSettings.findOne({ key: 'default' });
  if (!settings) {
    await WorkspaceSettings.create({ key: 'default' });
  }

  const companyCount = await Company.countDocuments();
  if (companyCount === 0) {
    const { INITIAL_COMPANIES, INITIAL_LEADS, INITIAL_LINKS } = await import(
      '../src/data/initialData.js'
    );
    if (INITIAL_COMPANIES.length) await Company.insertMany(INITIAL_COMPANIES);
    if (INITIAL_LINKS.length) await TrackingLink.insertMany(INITIAL_LINKS);
    if (INITIAL_LEADS.length) await Lead.insertMany(INITIAL_LEADS);
  }
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    mongoState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Auth
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required.' });
    }
    const exists = await AdminUser.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(409).json({ ok: false, error: 'Account already exists. Please sign in.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await AdminUser.create({
      id: `user-${Date.now()}`,
      name: (name || 'Xeedesign Admin').trim(),
      email: cleanEmail,
      passwordHash,
      role: 'Admin',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    const session = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = jwt.sign(session, JWT_SECRET, { expiresIn: '30d' });
    res.json({ ok: true, user: session, token });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    const user = await AdminUser.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
    }
    const match = await bcrypt.compare((password || '').trim(), user.passwordHash);
    if (!match) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
    }
    const session = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = jwt.sign(session, JWT_SECRET, { expiresIn: '30d' });
    res.json({ ok: true, user: session, token });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Bootstrap full state
app.get('/api/bootstrap', async (req, res) => {
  try {
    const [settings, companies, leads, links, linkLogs, whatsappLogs, notifications] =
      await Promise.all([
        WorkspaceSettings.findOne({ key: 'default' }).lean(),
        Company.find().sort({ createdAt: -1 }).lean(),
        Lead.find().sort({ createdAt: -1 }).lean(),
        TrackingLink.find().sort({ createdAt: -1 }).lean(),
        LinkLog.find().sort({ _id: -1 }).limit(100).lean(),
        WhatsappLog.find().sort({ _id: -1 }).limit(100).lean(),
        Notification.find().sort({ _id: -1 }).limit(40).lean(),
      ]);

    res.json({
      industries: settings?.industries || [],
      teamMembers: settings?.teamMembers || [],
      aiApiKey: settings?.aiApiKey || '',
      companies,
      leads,
      links,
      linkLogs,
      whatsappLogs,
      notifications,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public Client Portal endpoint (works on any device!)
app.get('/api/public/client/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const link = await TrackingLink.findOne({ slug }).lean();
    const company = link
      ? await Company.findOne({ id: link.companyId }).lean()
      : await Company.findOne({ slug }).lean();

    if (!company) return res.status(404).json({ error: 'Client not found' });

    const [leads, logs] = await Promise.all([
      Lead.find({ companyId: company.id }).lean(),
      LinkLog.find({ companyId: company.id }).sort({ _id: -1 }).limit(10).lean(),
    ]);

    res.json({ company, link, leads, logs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Companies
app.post('/api/companies', async (req, res) => {
  try {
    const { company, link } = req.body;
    const savedCompany = await Company.create(company);
    let savedLink = null;
    if (link) {
      savedLink = await TrackingLink.create(link);
    }
    res.json({ company: savedCompany, link: savedLink });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/companies/:id', async (req, res) => {
  try {
    const updated = await Company.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/companies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Promise.all([
      Company.deleteOne({ id }),
      TrackingLink.deleteMany({ companyId: id }),
      Lead.deleteMany({ companyId: id }),
      LinkLog.deleteMany({ companyId: id }),
      WhatsappLog.deleteMany({ companyId: id }),
    ]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Leads
app.post('/api/leads', async (req, res) => {
  try {
    const lead = await Lead.create(req.body);
    res.json(lead);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public External Website Lead Intake (CORS enabled for external domains)
app.post('/api/public/leads/intake', async (req, res) => {
  try {
    const {
      name,
      email = '',
      phone = '',
      service = '',
      sourceUrl = '',
      companySlug = '',
      companyName = 'Zolvex',
    } = req.body || {};

    if (!name || (!email && !phone)) {
      return res.status(400).json({ ok: false, error: 'Name and email or phone are required.' });
    }

    const cleanSlug = (companySlug || companyName || 'website-lead')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    let company = await Company.findOne({ slug: cleanSlug });
    if (!company) {
      company = await Company.create({
        id: `comp-${Date.now()}`,
        name: companyName || 'Website Enquiry',
        slug: cleanSlug,
        status: 'New Enquiry',
        hasWebsite: true,
        websiteUrl: sourceUrl ? new URL(sourceUrl).origin : '',
        brandColor: '#EC4899',
        industry: 'SaaS & Software',
        contactName: name.trim(),
        contactEmail: email.trim(),
        contactPhone: phone.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      });
    }

    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const lead = await Lead.create({
      id: `lead-${Date.now()}`,
      companyId: company.id,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      source: `${company.name} Website Form`,
      priority: 'Hot',
      status: 'New',
      followUpDate: new Date().toISOString().slice(0, 10),
      notes: [service ? `Service: ${service}` : '', sourceUrl ? `From: ${sourceUrl}` : '']
        .filter(Boolean)
        .join(' · '),
      activities: [
        {
          id: `act-${Date.now()}`,
          text: `Submitted enquiry on ${sourceUrl || company.name + ' website'}${
            service ? ` (${service})` : ''
          }`,
          timestamp: now,
        },
      ],
      createdAt: new Date().toISOString().slice(0, 10),
    });

    await Notification.create({
      id: `notif-${Date.now()}`,
      title: `New Website Lead: ${name.trim()}`,
      detail: `${company.name} · ${email || phone}${service ? ` · ${service}` : ''}`,
      color: company.brandColor || '#EC4899',
      read: false,
      timestamp: now,
    });

    res.json({ ok: true, leadId: lead.id, companyId: company.id });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.patch('/api/leads/:id', async (req, res) => {
  try {
    const updated = await Lead.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/leads/:id', async (req, res) => {
  try {
    await Lead.deleteOne({ id: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Links & Visit Logs
app.post('/api/links', async (req, res) => {
  try {
    const link = await TrackingLink.create(req.body);
    res.json(link);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/links/:slug/visit', async (req, res) => {
  try {
    const { slug } = req.params;
    const { log, notif } = req.body;
    await TrackingLink.updateOne(
      { slug },
      { $inc: { clicks: 1, uniqueVisitors: 1 } }
    );
    if (log) await LinkLog.create(log);
    if (notif) await Notification.create(notif);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// WhatsApp logs
app.post('/api/whatsapp', async (req, res) => {
  try {
    const entry = await WhatsappLog.create(req.body);
    if (req.body.type === 'Monthly Stats') {
      await Company.updateOne(
        { id: req.body.companyId },
        { $set: { lastReportSent: new Date().toISOString().slice(0, 10) } }
      );
    }
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Settings & Notifications
app.patch('/api/settings', async (req, res) => {
  try {
    const updated = await WorkspaceSettings.findOneAndUpdate(
      { key: 'default' },
      { $set: req.body },
      { new: true, upsert: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/notifications/read-all', async (req, res) => {
  try {
    await Notification.updateMany({}, { $set: { read: true } });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clear', async (req, res) => {
  try {
    await Promise.all([
      Company.deleteMany({}),
      Lead.deleteMany({}),
      TrackingLink.deleteMany({}),
      LinkLog.deleteMany({}),
      WhatsappLog.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB:', MONGODB_URI);
    await ensureDefaults();
    app.listen(PORT, () => {
      console.log(`Xeedesign Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
