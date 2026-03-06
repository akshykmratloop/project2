# Chatter-Box.ai - AI-Powered CX Platform

## Overview
Chatter-Box.ai is an AI-powered customer experience (CX) platform designed to streamline customer interactions. It features AI chatbots, a visual flow builder, multi-channel support, and automation tools. The platform enables users to visually design conversation flows, connect bots to social media (Meta/Facebook, X/Twitter), and integrate AI capabilities via OpenAI. It uses custom email/password authentication alongside Google, Microsoft, and Apple OAuth, with MongoDB for data persistence. The vision is to provide a comprehensive, adaptable, and scalable solution for businesses to manage and enhance their customer engagement across various digital touchpoints.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, Vite
- **Routing**: Wouter
- **State Management**: TanStack React Query
- **UI Components**: Shadcn/ui (Radix UI)
- **Styling**: Tailwind CSS, custom theming
- **Flow Editor**: React Flow for visual node-based bot building with custom node types.
- **UI/UX Decisions**: Fixed left panel for node editing, minimal canvas nodes, hierarchical flyout menus, bottom canvas toolbar.
- **White-Label System**: Supports full customization of appearance (theming, typography, logos, layout) via admin panel, with runtime CSS variable injection.
- **Custom Dashboard Builder**: Drag-and-drop interface for personalized dashboards with various widget types (kpi, charts, tables) and data sources.

### Backend Architecture
- **Framework**: Express.js
- **API Pattern**: RESTful API with shared route definitions.
- **Authentication**: Custom email/password and Passport.js for Google, Microsoft, Apple OAuth.
- **Session Management**: MongoDB-backed sessions.
- **Multi-Tenant Isolation**: `tenantMiddleware` ensures data isolation for each tenant.
- **Access Roles & Permissions**: Role-based access control with granular permissions across 15 feature categories.
- **Role Hierarchy**: `SYSTEM_ADMIN` > `SUPER_ADMIN` > `TENANT_OWNER` > `ADMIN` > `CX_MANAGER` > `AGENT` > `ANALYST` > `user`. Default role for new registrations: `user`.

### Data Storage
- **Database**: MongoDB (Atlas) with Mongoose ODM.
- **Key Collections**: `users`, `bots`, `flows`, `chatconversations`, `contacts`, `tags`, `triggers`, `webhooks`, `errorlogs`, `voicecalls`, `tenants`, `customdashboards`, `loginactivities`, `auditlogs`.
- **Multi-Channel Contact System**: Unified contact profiles with system-generated UUIDs, supporting multiple channel identities and contact merging.

### Project Structure
- `client/`: React frontend.
- `server/`: Express backend.
- `shared/`: Shared types, schemas, and route definitions.
- `server/replit_integrations/`: Modular integrations.

### Key Design Patterns
- **Type Safety**: Zod schemas for shared runtime validation.
- **API Contract**: Defined in `shared/routes.ts`.
- **Credential Security**: Write-only storage for bot credentials.
- **Modular Integrations**: Separated modules for auth, chat AI, image generation, and batch processing.

### CRM Integration (CRMAether-One)
- **Architecture**: Webhook-based bidirectional sync with API key authentication
- **Models**: `CrmIntegration` (config per tenant), `CrmSyncLog` (sync history)
- **Contact Fields**: `externalCrmId`, `crmSyncStatus` (synced/pending/failed/not_synced), `crmLastSyncedAt` on Contact model
- **Dedup Strategy**: Match by `externalCrmId` first, then by email; last-write-wins via `updatedAt` timestamps
- **Sync Directions**: bidirectional, push-only, pull-only
- **Inbound API**: `POST /api/crm/sync/incoming` authenticated via `X-API-Key` header (auto-generated `inboundApiKey`)
- **Outbound API**: `POST /api/crm/sync/push/:contactId` and `POST /api/crm/sync/bulk`
- **Config API**: `GET/PUT /api/crm/config`, `GET /api/crm/inbound-key`
- **Status API**: `GET /api/crm/sync/status` (logs + stats), `GET /api/crm/contacts` (contacts with sync status)
- **Files**: `server/routes/crm.ts`, `client/src/pages/CrmIntegration.tsx`
- **UI**: Sidebar "CRM" link under Engage section; Provider selection grid (8 CRM providers); Aether One has full 3-tab interface (Config, Contacts, Sync History); other providers show "Coming Soon" with integration step guides
- **Supported Providers**: Aether One (active, default), HubSpot, Salesforce, Zoho CRM, GoHighLevel, Oracle CX, Pipedrive, Freshsales (all coming soon with setup guides)

## External Dependencies

### Database
- **MongoDB**: Primary database via MongoDB Atlas.
- **Mongoose**: ODM for MongoDB.

### Authentication
- **Passport.js**: For custom email/password and social OAuth (Google, Microsoft, Apple).
- **bcryptjs**: Password hashing.
- **connect-mongo**: MongoDB-backed session store.

### AI Services
- **OpenAI API**: Chat completions and image generation via Replit AI Integrations.

### Social Platform Integrations
- **Meta/Facebook**: Messenger integration.
- **X/Twitter**: Bot functionality.
- **Telegram**: BotFather integration.
- **WeChat**: Official Account and Mini Program modes.
- **TikTok**: Video comment automation and DM auto-replies.

### Third-Party Integrations (40+ services across 8 categories)
- **AI & Language Models**: Google Gemini, Claude AI, xAI, Dialogflow, Speech-to-Text.
- **Automation & Workflows**: Zapier, Make (Integromat), Pabbly Connect.
- **Email Marketing**: Mailchimp, ActiveCampaign, Drip, Klaviyo, SendGrid, MailerLite, GetResponse, SendFox, Moosend, Platformly, Zoho Mail, Zoho Campaigns.
- **CRM & Sales**: PipeDrive, LeadSquared, Zoho CRM, Zoho Desk.
- **Payments & Commerce**: PayPal, Razorpay, WooCommerce.
- **Advertising & Analytics**: Facebook Ads, Facebook Conversion Tracking.
- **Voice & Audio**: ElevenLabs.
- **Data & Productivity**: Google Sheets, Microsoft 365, Microsoft Outlook, Microsoft Teams, Microsoft OneDrive, Microsoft Excel Online.

### Frontend Libraries
- **React Flow**: Visual flow editor.
- **Dagre**: Graph layout algorithm.
- **Radix UI**: Accessible UI primitives.
- **Lucide React**: Icon library.

## System Admin Dashboard
Platform-level administration dashboard for SYSTEM_ADMIN users to manage the entire platform.

**Models:**
- `LoginActivity`: Tracks all login attempts (success/failed) with IP address, user agent, session ID, tenant, role. Auto-cleanup via 90-day TTL index.
- `AuditLog`: Records administrative actions (role changes, user suspension, tenant management) with before/after details and IP address.

**System Admin Seed Protocol:**
The first SYSTEM_ADMIN is created via `POST /api/system-admin/seed`. This endpoint only works when zero SYSTEM_ADMIN users exist. The authenticated user calling it gets promoted. After that, only existing SYSTEM_ADMINs can promote others through the dashboard.

**API Routes (all protected by `isSystemAdmin` middleware):**
- `POST /api/system-admin/seed` — one-time bootstrap to create first system admin
- `GET /api/system-admin/stats` — platform-wide stats + login activity summary
- `GET /api/system-admin/users` — all users with pagination, search, role filter
- `GET /api/system-admin/users/:userId` — user detail + recent logins
- `PATCH /api/system-admin/users/:userId/role` — change user role + audit log
- `PATCH /api/system-admin/users/:userId/status` — suspend/activate user + audit log
- `POST /api/system-admin/users/:userId/force-logout` — destroy all user sessions + audit log
- `GET /api/system-admin/tenants` — all tenants with user/bot/flow counts
- `PATCH /api/system-admin/tenants/:tenantId/status` — suspend/activate tenant + audit log
- `GET /api/system-admin/login-activity` — paginated login history with filters
- `GET /api/system-admin/audit-log` — paginated audit log with filters

**UI Location:** Sidebar > "System Admin" link (visible only to SYSTEM_ADMIN role), route: `/system-admin`
- 6 tabs: Overview, Users, Tenants, Login Activity, Audit Log, Settings
- KPI cards, searchable/filterable tables, role change actions, suspend/activate toggles, force-logout buttons
- User tables show verification status badges (Email, Phone, 2FA) for each user
- Login activity shows IP addresses, user agents, timestamps, success/failure status
- Settings tab: toggle switches for Email Verification, Phone Verification, Two-Factor Authentication

**Super Admin Dashboard:**
- Direct Customers table shows verification status (Email, Phone, 2FA badges) per user
- Force-logout button per user (destroys all active sessions)
- Switch-to-user (impersonate) button per user — admin can view the app as that user
- User activity dialog shows all audit logs + login activity per user with date filters and export
- Date filter (from/to) on Direct Customers table
- Export users to CSV (respects search and date filters)
- Import users from CSV (Email column required; optional: First Name, Last Name, Role, Phone)
- KPI cards on Overview tab are clickable (Total Users → customers tab, Partners → partners tab, etc.)
- Impersonation banner shown globally when admin is viewing as another user, with "Return to Admin" button

**Super Admin API Routes:**
- `POST /api/admin/users/:userId/force-logout` — destroy all user sessions (isSuperAdmin)
- `POST /api/admin/impersonate/:userId` — switch to user account (isSuperAdmin)
- `POST /api/admin/stop-impersonation` — return to original admin account
- `GET /api/admin/customers/export` — CSV export of users (with date/search filters)
- `POST /api/admin/customers/import` — import users from CSV data
- `GET /api/admin/users/:userId/activity` — user activity (audit logs + login history, date filters, pagination)
- `GET /api/admin/users/:userId/activity/export` — CSV export of user activity

## User Verification & 2FA

**Models:**
- `SystemSettings`: Key-value store for platform-wide settings (key, value, updatedBy, updatedAt). Singleton per setting key.

**User Model Fields (verification-related):**
- `phone` (String) — user's phone number
- `phoneVerified` (Boolean, default: false)
- `emailVerified` (Boolean, default: false) — pre-existing field
- `emailVerificationCode` / `emailVerificationExpiry` — 6-digit OTP + 10-min expiry
- `phoneVerificationCode` / `phoneVerificationExpiry` — 6-digit OTP + 10-min expiry
- `twoFactorEnabled` (Boolean, default: false)
- `twoFactorSecret` (String) — TOTP secret for authenticator apps
- `twoFactorBackupCodes` ([String]) — 10 recovery codes, single-use

**System Settings Keys:**
- `emailVerificationEnabled` (default: false) — controls email OTP verification
- `phoneVerificationEnabled` (default: false) — controls phone OTP verification
- `twoFactorEnabled` (default: false) — controls TOTP 2FA availability

**Email Verification Flow:**
1. User clicks "Send Verification Code" on Profile page
2. Backend generates 6-digit OTP, stores with 10-min expiry, sends via SMTP (or logs to console if no SMTP configured)
3. User enters code on Profile page, backend verifies and sets emailVerified=true

**Phone Verification Flow:**
Same as email but for phone number. Currently logs OTP to console (SMS gateway placeholder).

**2FA (TOTP) Flow:**
1. User clicks "Enable 2FA" on Profile page
2. Backend generates TOTP secret, returns otpauth:// URI
3. Profile page displays QR code (via external QR API) for scanning with Google Authenticator/Authy
4. User enters 6-digit code from authenticator app to confirm setup
5. Backend generates 10 backup recovery codes (single-use)
6. On login, if 2FA enabled: server returns `{ requires2FA: true, userId }` instead of completing login
7. Login page shows OTP input; user enters code from authenticator or backup code
8. Backend verifies and completes login via `req.login()`

**Verification API Routes:**
- `POST /api/auth/send-email-verification` — send 6-digit email OTP (auth required)
- `POST /api/auth/verify-email` — verify email OTP code (auth required)
- `POST /api/auth/send-phone-verification` — send 6-digit phone OTP (auth required)
- `POST /api/auth/verify-phone` — verify phone OTP code (auth required)
- `POST /api/auth/2fa/setup` — generate TOTP secret + QR URI (auth required)
- `POST /api/auth/2fa/verify-setup` — confirm 2FA setup with TOTP token (auth required)
- `POST /api/auth/2fa/disable` — disable 2FA (requires password, auth required)
- `POST /api/auth/2fa/verify` — verify TOTP during login (no auth, uses userId)
- `GET /api/auth/settings` — which verification methods are enabled (auth required)
- `GET /api/system-admin/settings` — all system settings (system admin only)
- `PATCH /api/system-admin/settings` — update a setting (system admin only, creates audit log)

**Email Service:** `server/services/emailService.ts`
- Uses nodemailer with SMTP config via env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- Falls back to console logging if SMTP not configured (development mode)

**Dependencies:** `otplib` (TOTP), `qrcode` (QR generation), `nodemailer` (email sending)