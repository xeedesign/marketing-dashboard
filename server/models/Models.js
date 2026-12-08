import mongoose from 'mongoose';

const adminUserSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'Admin' },
    createdAt: { type: String },
  },
  { timestamps: true }
);

const workspaceSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    industries: {
      type: [String],
      default: [
        'Health & Wellness',
        'Financial Technology',
        'E-Commerce & D2C',
        'Real Estate & Architecture',
        'SaaS & Software',
        'Education & EdTech',
        'Hospitality & Food',
      ],
    },
    teamMembers: {
      type: [
        {
          id: String,
          name: String,
          role: String,
          email: String,
        },
      ],
      default: [{ id: 'tm-1', name: 'Tanush S.', role: 'Admin', email: 'admin@xeedesign.com' }],
    },
    aiApiKey: { type: String, default: '' },
  },
  { timestamps: true }
);

const companySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    status: { type: String, default: 'New Enquiry' },
    lastReportSent: { type: String, default: null },
    monthlyAutoSend: { type: Boolean, default: false },
    portalPin: { type: String, default: '' },
    hasWebsite: { type: Boolean, default: true },
    currentMarketingBy: { type: String, default: 'Other Agency' },
    brandColor: { type: String, default: '#EC4899' },
    logoUrl: { type: String, default: '' },
    websiteUrl: { type: String, default: '' },
    industry: { type: String, default: 'General Business' },
    contactName: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    address: { type: String, default: '' },
    contacts: { type: Array, default: [] },
    requirements: { type: String, default: '' },
    team: { type: [String], default: [] },
    assets: { type: [String], default: [] },
    services: { type: mongoose.Schema.Types.Mixed, default: {} },
    jobs: { type: Array, default: [] },
    subscriptions: { type: Array, default: [] },
    scores: { type: mongoose.Schema.Types.Mixed, default: {} },
    auditIssues: { type: Array, default: [] },
    fixPlan: { type: [String], default: [] },
    analytics: { type: mongoose.Schema.Types.Mixed, default: null },
    createdAt: { type: String },
  },
  { timestamps: true }
);

const leadSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    companyId: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    source: { type: String, default: 'Direct' },
    priority: { type: String, default: 'Warm' },
    status: { type: String, default: 'New' },
    followUpDate: { type: String, default: '' },
    meeting: { type: mongoose.Schema.Types.Mixed, default: null },
    notes: { type: String, default: '' },
    activities: { type: Array, default: [] },
    createdAt: { type: String },
  },
  { timestamps: true }
);

const trackingLinkSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    companyId: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    label: { type: String, default: '' },
    clicks: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    createdAt: { type: String },
  },
  { timestamps: true }
);

const linkLogSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    linkId: { type: String },
    companyId: { type: String, required: true },
    companyName: { type: String },
    brandColor: { type: String },
    slug: { type: String },
    timestamp: { type: String },
    source: { type: String },
    device: { type: String },
    action: { type: String },
  },
  { timestamps: true }
);

const whatsappLogSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    companyId: { type: String, required: true },
    recipient: { type: String },
    phone: { type: String },
    type: { type: String },
    message: { type: String },
    status: { type: String, default: 'Sent' },
    timestamp: { type: String },
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String },
    detail: { type: String },
    color: { type: String, default: '#EC4899' },
    read: { type: Boolean, default: false },
    timestamp: { type: String },
  },
  { timestamps: true }
);

export const AdminUser = mongoose.model('AdminUser', adminUserSchema);
export const WorkspaceSettings = mongoose.model('WorkspaceSettings', workspaceSettingsSchema);
export const Company = mongoose.model('Company', companySchema);
export const Lead = mongoose.model('Lead', leadSchema);
export const TrackingLink = mongoose.model('TrackingLink', trackingLinkSchema);
export const LinkLog = mongoose.model('LinkLog', linkLogSchema);
export const WhatsappLog = mongoose.model('WhatsappLog', whatsappLogSchema);
export const Notification = mongoose.model('Notification', notificationSchema);
