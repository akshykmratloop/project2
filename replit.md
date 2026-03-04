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

### Data Storage
- **Database**: MongoDB (Atlas) with Mongoose ODM.
- **Key Collections**: `users`, `bots`, `flows`, `chatconversations`, `contacts`, `tags`, `triggers`, `webhooks`, `errorlogs`, `voicecalls`, `tenants`, `customdashboards`.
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