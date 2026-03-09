# Chatter-Box.ai - AI-Powered CX Platform

## Overview
Chatter-Box.ai is an AI-powered customer experience (CX) platform designed to streamline customer interactions through AI chatbots, a visual flow builder, multi-channel support, and automation tools. It allows users to visually design conversation flows, integrate with social media platforms (Meta/Facebook, X/Twitter), and leverage OpenAI for advanced AI capabilities. The platform uses custom email/password authentication alongside Google, Microsoft, and Apple OAuth, with MongoDB for data persistence. Its core vision is to provide a comprehensive, adaptable, and scalable solution for businesses to manage and enhance customer engagement across various digital touchpoints, offering a robust and flexible environment for diverse business needs.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React and TypeScript, using Vite for development. Wouter handles routing, and TanStack React Query manages state. UI components are developed with Shadcn/ui (Radix UI) and styled using Tailwind CSS, supporting custom theming. A visual flow editor, powered by React Flow, enables node-based bot building with custom node types. UI/UX decisions prioritize a fixed left panel for node editing, minimal canvas nodes, hierarchical flyout menus, and a bottom canvas toolbar. The system includes a white-labeling feature for full customization of appearance via an admin panel and a custom dashboard builder with drag-and-drop functionality for personalized widgets and data sources.

### Design System
- **Color Palette**: Professional teal-to-indigo gradient brand identity (primary HSL 191 91% 37%)
- **Typography**: Plus Jakarta Sans (body), Outfit (display/headings)
- **CSS Architecture**: Custom gradient variables (`--gradient-brand`, `--gradient-brand-soft`, `--gradient-brand-vivid`), utility classes (`gradient-text`, `gradient-btn`, `card-elevated`, `card-interactive`, `glass-card`, `stat-card`, `sidebar-nav-item`), staggered animations (`animate-slide-up`, `animate-scale-in`, `animate-float`)
- **Sidebar**: Dark theme (`--sidebar-bg/fg/muted/active` variables), gradient active states with glow shadows, tooltips on collapsed items, user profile with Crown plan badge
- **Auth Page**: Split layout — left brand showcase with gradient background, feature highlights, and testimonial card; right side form with glassmorphism accents
- **Dashboard**: Gradient hero welcome section with dot-pattern overlay, 4-column KPI stat cards with icons/trends/sparklines, polished empty states with pulsing gradient effects
- **Bot Cards**: Interactive hover with gradient accent line, status badges, channel indicators, activity sparklines, animated "Open Builder" button
- **Dark Mode**: Full dark mode support via `.dark` class with adjusted gradients, sidebar, and surface colors

### Backend Architecture
The backend uses Express.js, implementing a RESTful API with shared route definitions. Authentication supports custom email/password and social OAuth via Passport.js (Google, Microsoft, Apple), with MongoDB-backed sessions. A `tenantMiddleware` ensures multi-tenant data isolation. Role-based access control (RBAC) is implemented with granular permissions across 15 feature categories and a hierarchy from `SYSTEM_ADMIN` to `user`.

### Data Storage
MongoDB Atlas is used as the primary database with Mongoose ODM. Key collections include `users`, `bots`, `flows`, `chatconversations`, `contacts`, `tags`, `triggers`, `webhooks`, `errorlogs`, `voicecalls`, `tenants`, `customdashboards`, `loginactivities`, and `auditlogs`. A multi-channel contact system unifies contact profiles with UUIDs, supporting multiple channel identities and contact merging.

### Project Structure
The project is organized into `client/` (React frontend), `server/` (Express backend), and `shared/` (common types, schemas, route definitions). Modular integrations reside in `server/replit_integrations/`.

### Key Design Patterns
The architecture emphasizes type safety through Zod schemas for shared runtime validation and a clearly defined API contract in `shared/routes.ts`. Bot credentials are stored securely as write-only, and integrations for auth, chat AI, image generation, and batch processing are modularized.

### CRM Integration (CRMAether-One)
The CRM integration is webhook-based with bidirectional synchronization and API key authentication. It supports contact field synchronization, deduplication strategies based on `externalCrmId` or email, and various sync directions (bidirectional, push-only, pull-only). The system includes dedicated APIs for inbound/outbound sync, configuration, and status monitoring. The UI offers a dedicated section for CRM integration, supporting Aether One and providing placeholders for other major CRM providers like HubSpot and Salesforce.

### System Admin Dashboard
A platform-level administration dashboard for `SYSTEM_ADMIN` users provides comprehensive management capabilities. It tracks login activities (`LoginActivity`) and administrative actions (`AuditLog`), with TTL indexes for data retention. The system includes a secure protocol for seeding the first `SYSTEM_ADMIN` and offers API routes for managing users, tenants, and system-wide settings, all protected by `isSystemAdmin` middleware. The UI provides tabs for overview, user management, tenant management, login activity, audit logs, and settings, featuring KPIs, searchable tables, and actions like role changes, user suspension, and force-logout.

### User Verification & 2FA
The platform supports email and phone verification, along with Two-Factor Authentication (TOTP). `SystemSettings` control the enablement of these features. User models include fields for `phone`, `phoneVerified`, `emailVerified`, and OTP/2FA related data (`emailVerificationCode`, `phoneVerificationCode`, `twoFactorEnabled`, `twoFactorSecret`, `twoFactorBackupCodes`). The system implements flows for sending and verifying OTPs for email and phone, and a comprehensive TOTP 2FA setup and verification process, including backup codes and login-time verification. An `emailService` handles sending verification emails via Nodemailer, with a fallback to console logging for development.

## External Dependencies

### Database
- **MongoDB**: Primary database, utilized via MongoDB Atlas.
- **Mongoose**: Object Data Modeling (ODM) library for MongoDB.

### Authentication
- **Passport.js**: For integrating custom email/password and social OAuth (Google, Microsoft, Apple).
- **bcryptjs**: Used for secure password hashing.
- **connect-mongo**: MongoDB-backed session store for persistent user sessions.

### AI Services
- **OpenAI API**: Integrated for chat completions and image generation capabilities.

### Channel Settings
The platform integrates with various communication channels, including:
- **Messaging**: Facebook Messenger, WhatsApp, Instagram, Telegram, Web Chat, WeChat, SMS.
- **Social**: X/Twitter, TikTok.
- **Other**: Email, Voice/IVR.
Each channel has guided setup flows, credential management, and connection testing.

### Social Platform Integrations
- **Meta/Facebook**: Messenger integration.
- **X/Twitter**: Bot functionality.
- **Telegram**: BotFather integration.
- **WeChat**: Official Account and Mini Program modes.
- **TikTok**: Video comment automation and DM auto-replies.
- **WhatsApp**: Business API integration.
- **Twilio**: For SMS functionality.

### Third-Party Integrations
The platform supports integration with over 40 services across various categories:
- **AI & Language Models**: Google Gemini, Claude AI, xAI, Dialogflow, Speech-to-Text.
- **Automation & Workflows**: Zapier, Make (Integromat), Pabbly Connect.
- **Email Marketing**: Mailchimp, ActiveCampaign, Drip, Klaviyo, SendGrid, MailerLite, GetResponse, SendFox, Moosend, Platformly, Zoho Mail, Zoho Campaigns.
- **CRM & Sales**: PipeDrive, LeadSquared, Zoho CRM, Zoho Desk.
- **Payments & Commerce**: PayPal, Razorpay, WooCommerce.
- **Advertising & Analytics**: Facebook Ads, Facebook Conversion Tracking.
- **Voice & Audio**: ElevenLabs.
- **Data & Productivity**: Google Sheets, Microsoft 365, Microsoft Outlook, Microsoft Teams, Microsoft OneDrive, Microsoft Excel Online.

### Frontend Libraries
- **React Flow**: Core library for the visual flow editor.
- **Dagre**: Graph layout algorithm for flow visualization.
- **Radix UI**: Provides accessible UI primitives.
- **Lucide React**: Icon library used across the application.

### Verification & 2FA Dependencies
- **otplib**: For Time-based One-Time Password (TOTP) generation and verification.
- **qrcode**: For generating QR codes for 2FA setup.
- **nodemailer**: For sending emails, including verification codes.