# Chatter-Box.ai - AI-Powered CX Platform

## Overview

Chatter-Box.ai is a comprehensive customer experience (CX) platform with AI-powered chatbots, visual flow builder, multi-channel support, and automation tools. Users can design conversation flows visually using React Flow, connect their bots to social platforms (Meta/Facebook, X/Twitter), and leverage AI capabilities through OpenAI integration. The application uses custom email/password authentication with Google, Microsoft, and Apple OAuth social login options, and MongoDB for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled via Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Flow Editor**: React Flow (reactflow) for visual node-based bot building with custom node types (Message, Input, AI Response, Condition)

### Backend Architecture
- **Framework**: Express.js with JavaScript (using tsx for loading)
- **API Pattern**: RESTful API with route definitions in `shared/routes.ts`
- **Authentication**: Custom email/password auth with Google, Microsoft, Apple OAuth via Passport.js
- **Session Management**: MongoDB-backed sessions via connect-mongo

### Data Storage
- **Database**: MongoDB (Atlas) with Mongoose ODM
- **Connection**: `MONGODB_URI` environment variable
- **Schema Location**: `shared/schema.ts` contains all Mongoose models (server-only; client uses `import type` only)
- **Validation**: `shared/validation.js` contains Zod schemas for request validation
- **Key Collections**:
  - `users`: User profiles with email/password and social OAuth identities
  - `bots`: User-created chatbots with platform credentials
  - `flows` and `flowfolders`: Visual flow builder data
  - `chatconversations` and `chatmessages`: AI chat history
  - `contacts`: Unified contact profiles with channel identities
  - `tags`, `customfields`, `triggers`, `webhooks`, `magiclinks`, `dripcampaigns`, `entrypoints`: Automation tools
  - `errorlogs`: Error tracking
  - `voicecalls`, `voiceagents`, `voiceflows`, `voicecampaigns`: VocalFlow IVR module
  - `siptrunks`: SIP trunk configurations for Indian telecom providers (Airtel, Jio, Vi)
  - `virtualnumbers`: Virtual phone number pool with DID, toll-free, and mobile types
  - `tenants`: Multi-tenant configuration with plan, usage limits, and branding

### Multi-Channel Contact System
The platform uses a unified contact identity system where:
- Each contact has a **system-generated UUID** (the unified contact ID)
- Contacts can have multiple **channel identities** (e.g., same person on Messenger, WhatsApp, Email)
- Each channel identity stores:
  - Channel-specific ID from the external platform
  - Channel profile data (username, display name, avatar)
  - Engagement metrics (messages sent/received)
  - Interaction timestamps
- **Contact merging**: When discovered that two contacts are the same person, their identities can be merged under one unified profile
- **Footprints**: Track all activity per channel identity for audit and analytics

### Project Structure
- `client/`: React frontend application
- `server/`: Express backend with route handlers
- `shared/`: Shared types, schemas, and route definitions used by both client and server
- `server/replit_integrations/`: Modular integrations for auth, chat AI, image generation, and batch processing

### Key Design Patterns
- **Type Safety**: Zod schemas for runtime validation, shared between frontend and backend
- **API Contract**: Route definitions in `shared/routes.ts` define paths, methods, and response schemas
- **Credential Security**: Bot credentials (API keys, tokens) are write-only - never returned from API responses
- **Modular Integrations**: Auth, chat, image, and batch processing are organized as separate integration modules
- **Multi-Tenant Isolation**: `tenantMiddleware` extracts `tenantId` from authenticated user and attaches to `req.tenantId`; all storage queries filter by `tenantId`; admin routes are exempt from tenant filtering

## External Dependencies

### Database
- **MongoDB**: Primary database via MongoDB Atlas, connection via `MONGODB_URI` environment variable
- **Mongoose**: ODM for MongoDB with schema definitions in `shared/schema.ts`

### Authentication
- **Custom Auth**: Email/password authentication with Passport.js and bcryptjs
- **Social OAuth Providers**: Google, Microsoft, and Apple Sign-In via Passport strategies
  - Google: `passport-google-oauth20` — requires `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - Microsoft: `passport-microsoft` — requires `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`
  - Apple: `passport-apple` — requires `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`
- **Provider Status API**: `GET /api/auth/providers` returns which OAuth providers are configured
- **Session**: MongoDB-backed sessions via connect-mongo, `SESSION_SECRET` environment variable

### AI Services
- **OpenAI API**: Chat completions and image generation via Replit AI Integrations
- **Environment Variables**: `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Social Platform Integrations (Configured per-bot)
- **Meta/Facebook**: Page token and verify token for Messenger integration
- **X/Twitter**: API keys, secrets, and access tokens for Twitter bot functionality
- **Telegram**: Bot token and BotFather integration with command management
- **WeChat**: Official Account and Mini Program modes with custom menu builder
- **TikTok**: Video comment automation and DM auto-replies for creators

### Third-Party Integrations (Settings > Integrations Tab)
The integrations tab organizes 40+ services into 8 categories:
- **AI & Language Models**: OpenAI, Google Gemini, Claude AI, xAI, Dialogflow, Speech-to-Text
- **Automation & Workflows**: Zapier, Make (Integromat), Pabbly Connect
- **Email Marketing**: Mailchimp, ActiveCampaign, Drip, Klaviyo, SendGrid, MailerLite, GetResponse, SendFox, Moosend, Platformly, Zoho Mail, Zoho Campaigns
- **CRM & Sales**: PipeDrive, LeadSquared, Zoho CRM, Zoho Desk
- **Payments & Commerce**: PayPal, Razorpay, WooCommerce
- **Advertising & Analytics**: Facebook Ads, Facebook Conversion Tracking
- **Voice & Audio**: ElevenLabs
- **Data & Productivity**: Google Sheets, Microsoft 365, Microsoft Outlook, Microsoft Teams, Microsoft OneDrive, Microsoft Excel Online

Security: The UI only stores connection status (array of IDs in `connectedIntegrations`). Credentials are collected but not persisted to the database - in production, these should be sent to a dedicated secure endpoint.

### Frontend Libraries
- **React Flow**: Visual flow editor for bot conversation design
- **Dagre**: Graph layout algorithm for auto-arranging flow nodes
- **Radix UI**: Accessible UI primitives (dialog, dropdown, tabs, etc.)
- **Lucide React**: Icon library

### Multi-Channel Flow Builder (v2 - ManyChat-style)
The flow builder uses a fixed left panel design inspired by modern chatbot platforms like ManyChat:

**Design Principles:**
- Fixed left panel (420px) for node editing when a node is selected
- Minimal canvas nodes with just icon, title, and block count
- Hierarchical flyout menus within the panel for content/action selection
- Bottom canvas toolbar for canvas controls (preview, zoom, auto-layout)

**WhatsApp Content Types** (`client/src/lib/whatsapp-content-types.ts`):
- Text, Image, Card, Get User Data, Video, Options List
- Template Message (Pro), Typing indicator, Audio, File
- WhatsApp Flows, View Catalog, Send Products, Location

**Action Types** (hierarchical submenus):
- Inbox: Transfer to Human/Bot, Assign Admin, Round Robin, Archive, Block, Add Notes, Follow Up
- Tags: Add/Remove Tag
- Fields: Set/Clear Custom Field, Notify Admins
- Integrations: Google Sheets, Pipelines, Log Events, SMS/Messenger/Instagram
- Subscriptions: Subscribe/Unsubscribe Broadcasts
- Contacts: Delete Contact
- Triggers: Zapier, Make (Integromat), Pabbly Connect
- Tools: JSON Parse, Format Date, Random Generate, Character Counter

**Architecture:**
- `client/src/components/flow/NodeEditorPanel.tsx`: Fixed left panel for editing selected node
  - Channel selector (WhatsApp, Messenger, Instagram, Telegram, All Channels)
  - Content blocks list with inline editing and move up/down reordering
  - "+ Add Content" button with hierarchical flyout menus (File, Actions, etc.)
- `client/src/components/flow/CleanNodes.tsx`: Minimal canvas node components
  - StartNode: Red play button, "Start" label
  - SendMessageNode: Channel icon, title, block count badge, Continue handle
  - LegacyMessageNode: Backward-compatible node for existing flows
- `client/src/components/flow/CanvasToolbar.tsx`: Bottom toolbar (preview, zoom, auto-layout, add)
- `client/src/pages/BotBuilder.tsx`: Main builder with panel-canvas wiring

**Panel-Canvas Wiring:**
- onNodeClick → opens NodeEditorPanel (except for start nodes)
- onPaneClick → closes NodeEditorPanel
- handleUpdateNode → persists changes to node data

**Data Model:**
- Nodes use `blocks[]` array for ordered content blocks
- Each block has: `id`, `type`, `payload` (type-specific data)
- Actions stored in `actions[]` array with `id`, `type`, `config`
- Move up/down reordering updates blocks array order

### White-Label System
The platform supports white-label deployment allowing partners to fully customize the platform appearance.

**Key Components:**
- `shared/schema.ts`: WhitelabelPartner model with branding (lightTheme/darkTheme), typography, logos, layout config
- `server/routes.ts`: 15+ admin API routes under `/api/admin/` for partner CRUD, branding, layout, reports, user roles
- `client/src/hooks/use-whitelabel.ts`: WhiteLabelProvider context + useWhiteLabelData hook for runtime CSS variable injection + useAdminRole hook
- `client/src/pages/admin/SuperAdminDashboard.tsx`: Overview stats, partner management, customer listing
- `client/src/pages/admin/WhiteLabelCustomizer.tsx`: 4-section editor (Color Theme, Typography, Logo & Icons, Panel & Layout)

**User Roles:**
- `SUPER_ADMIN`: Platform super administrator (full access to all partners and users)
- `TENANT_OWNER`: Tenant/white-label partner administrator (can customize their own branding)
- `ADMIN`: Standard admin user (default role for new users)
- `CX_MANAGER`: Customer experience manager
- `AGENT`: Support agent
- `ANALYST`: Analytics/reporting access
- First user self-promotes via `POST /api/admin/promote`; subsequent promotions require SUPER_ADMIN

**Theming:**
- CSS variables injected at runtime via `useWhiteLabelData` hook
- Separate light/dark theme objects with HSL color format
- Google Fonts integration (20+ fonts) plus custom font URL support
- Logo and favicon upload via Object Storage

**Admin Routes (all under /api/admin/):**
- `GET /partners` - List all partners (super_admin)
- `POST /partners` - Create partner (super_admin)
- `GET /partners/:id` - Get partner details
- `PUT /partners/:id` - Update partner
- `DELETE /partners/:id` - Delete partner (super_admin)
- `PUT /partners/:id/branding` - Update branding/theme
- `PUT /partners/:id/layout` - Update layout config
- `GET /report/overview` - Admin dashboard stats
- `GET /customers` - List all customers
- `POST /promote` - Promote user to admin role

### Access Roles & Permissions System
Custom role-based access control allowing admins to create access profiles with granular feature permissions.

**Schema:** `AccessRole` model in `shared/schema.ts` with:
- `name`, `description`, `createdBy`, `isSystem` flag
- `permissions` object with 15 feature categories, each containing action-level booleans (view, create, edit, delete, manage, etc.)

**Feature Categories:** Analytics, Dashboard, Inbox, Contacts, Flows, Bots, Broadcasts, AI Center, Tools, Settings, Admin Panel, Voice/IVR, White-Label, Integrations, Billing

**User Assignment:** Users have `assignedRoleId` field referencing AccessRole. Assigned via Settings > Admins section.

**API Routes (admin-only):**
- `GET /api/access-roles` - List all roles
- `POST /api/access-roles` - Create role with permissions grid
- `PUT /api/access-roles/:id` - Update role
- `DELETE /api/access-roles/:id` - Delete role (unassigns from users)
- `PUT /api/users/:userId/role` - Assign/remove role from user
- `GET /api/admin/users` - List all users with populated roles

**UI Location:** Settings > Admins tab > "Roles & Permissions" section
- Permission grid with checkboxes for each feature/action combination
- Select All / Clear All bulk actions
- Role cards showing permission count and assigned user count
- Duplicate, edit, delete actions per role
- User listing with "Assign Role" button and role dropdown