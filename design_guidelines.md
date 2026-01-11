# ChatterBox.ai Design Guidelines

## Design Approach
**Reference-Based: Modern B2B SaaS**
Drawing inspiration from Intercom, Stripe, and Linear - prioritizing clean layouts, generous whitespace, and clear information hierarchy. The design conveys enterprise credibility while maintaining approachability through modern aesthetics.

**Core Principles:**
- Clarity over decoration
- Generous breathing room between sections
- Visual hierarchy through scale and weight, not embellishment
- Professional polish with human warmth

---

## Typography

**Font Family:** 
- Primary: Inter (Google Fonts) - UI elements, body text
- Accent: Space Grotesk (Google Fonts) - Headlines, emphasis

**Scale:**
- Hero Headline: 4xl-6xl (responsive), font-bold, tracking-tight
- Section Headlines: 3xl-4xl, font-bold
- Feature Titles: xl-2xl, font-semibold
- Body Text: base-lg, font-normal, leading-relaxed
- Captions/Labels: sm, font-medium, uppercase tracking-wide

---

## Layout System

**Spacing Primitives:** Tailwind units of 4, 6, 8, 12, 16, 20, 24 (as in p-4, gap-8, py-16, etc.)

**Grid System:**
- Container: max-w-7xl mx-auto px-6 lg:px-8
- Section Padding: py-16 md:py-24 lg:py-32
- Component Gaps: gap-8 md:gap-12 lg:gap-16

**Responsive Breakpoints:**
- Mobile-first approach
- Multi-column layouts: md:grid-cols-2 lg:grid-cols-3 where appropriate
- Always stack to single column on mobile

---

## Component Library

### Navigation
**Header:** Sticky top navigation with logo left, menu center, CTA right. Height: h-16 md:h-20. Backdrop blur effect. Primary CTA button (Request Demo).

### Hero Section
**Layout:** Two-column split (60/40) - Left: headline + subheadline + dual CTAs + trust indicators ("Trusted by 500+ enterprises"). Right: Hero image with subtle shadow/border treatment. Padding: py-20 md:py-32.

**Buttons on Hero Image:** Glass-morphism effect (backdrop-blur-md bg-white/20 border border-white/30) for any buttons overlaying images.

### Feature Sections
**Primary Features:** Three-column grid, each card with icon (64px), title, description, subtle hover lift effect. Icons from Heroicons (outline style).

**Product Showcase:** Alternating two-column layouts - screenshot left/content right, then reverse. Screenshots with device frames or browser chrome mockups.

### Social Proof
**Customer Logos:** Grayscale logos grid, 6-8 logos, subtle opacity. Four columns desktop, two tablet, one mobile.

**Testimonials:** Two-column cards with customer photo (circular, 56px), quote, name, title, company. Include star ratings.

### Stats Section
**Layout:** Four-column grid centered, each stat large number (4xl-5xl, font-bold), small label below. Background treatment: subtle gradient or image overlay with backdrop-blur.

### Integration/Technology
**Platform Grid:** Three-column showcase of integrations/platforms with logos and brief descriptions. Simple card treatment.

### CTA Section
**Final CTA:** Centered, generous padding (py-24), headline + subheadline + primary button + secondary link. Optional background treatment.

### Footer
**Structure:** Four-column layout (Product, Company, Resources, Legal) + Newsletter signup. Include social icons, trust badges (SOC2, GDPR compliant). Copyright and additional links at bottom.

---

## Images

### Hero Image (Large)
**Description:** Dashboard interface screenshot showing AI chat conversations with analytics overlay. Modern, clean interface with message bubbles, sentiment indicators, automated response suggestions. Bright, professional aesthetic.
**Placement:** Right column of hero section, approximately 800x600px rendered size.

### Product Screenshots (3-4)
**Description:** Various UI views - conversation analytics dashboard, automated workflow builder, real-time chat interface, reporting dashboard. Each showing clear product value.
**Placement:** Throughout feature sections in alternating layouts.

### Background Elements
**Description:** Subtle abstract tech patterns, mesh gradients, or geometric shapes - never competing with content, used sparingly for section breaks or behind stats.
**Placement:** Stats section background, possible subtle texture in hero.

### Customer Photos
**Description:** Professional headshots, diverse representation, warm and approachable.
**Placement:** Testimonial cards, circular crops.

---

## Page Structure (7 Sections)

1. **Navigation** - Sticky header with branding and CTAs
2. **Hero** - Large headline, image, dual CTAs, trust indicators
3. **Customer Logos** - Social proof bar
4. **Core Features** - Three-column grid showcasing AI capabilities
5. **Product Showcase** - Two alternating sections with screenshots
6. **Testimonials + Stats** - Combined section, two-column testimonials above, four-column stats below
7. **Integration Ecosystem** - Platform compatibility showcase
8. **Final CTA** - Strong conversion focus
9. **Footer** - Comprehensive navigation and signup

**Animations:** Minimal - subtle fade-ins on scroll, gentle hover states only. No distracting motion.