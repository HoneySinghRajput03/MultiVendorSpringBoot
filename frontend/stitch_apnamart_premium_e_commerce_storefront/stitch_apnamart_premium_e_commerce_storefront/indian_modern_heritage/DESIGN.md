---
name: Indian Modern Heritage
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#44474d'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#75777e'
  outline-variant: '#c5c6cd'
  surface-tint: '#515f78'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#0d1c32'
  on-primary-container: '#76849f'
  inverse-primary: '#b9c7e4'
  secondary: '#735c00'
  on-secondary: '#ffffff'
  secondary-container: '#fed65b'
  on-secondary-container: '#745c00'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#2e1500'
  on-tertiary-container: '#c66d00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#b9c7e4'
  on-primary-fixed: '#0d1c32'
  on-primary-fixed-variant: '#39475f'
  secondary-fixed: '#ffe088'
  secondary-fixed-dim: '#e9c349'
  on-secondary-fixed: '#241a00'
  on-secondary-fixed-variant: '#574500'
  tertiary-fixed: '#ffdcc2'
  tertiary-fixed-dim: '#ffb77a'
  on-tertiary-fixed: '#2e1500'
  on-tertiary-fixed-variant: '#6d3a00'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  display-lg:
    fontFamily: Montserrat
    fontSize: 64px
    fontWeight: '700'
    lineHeight: 72px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Montserrat
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-sm:
    fontFamily: Montserrat
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.1em
  price-display:
    fontFamily: Montserrat
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  section-gap: 120px
---

## Brand & Style

The design system embodies a "New India" aesthetic—fusing centuries of heritage with world-class contemporary minimalism. It targets a discerning, affluent audience that values both cultural identity and modern luxury. The emotional response is one of trust, exclusivity, and effortless elegance.

The visual style is **Corporate / Modern** with **Glassmorphic** accents. It prioritizes clarity and high-end product photography. Whitespace is used as a luxury element, allowing product imagery to breathe. Transitions are smooth and purposeful, emphasizing a tactile, premium feel through subtle scaling and soft elevations.

## Colors

This design system utilizes a sophisticated palette that balances deep authority with warm, vibrant accents.

- **Primary (Deep Navy):** Used for core branding, typography, and primary navigation to establish stability.
- **Secondary (Heritage Gold):** Reserved for high-value CTAs, badges, and premium indicators. 
- **Tertiary (Saffron):** Used sparingly as an energy accent for interactive states or "New" indicators.
- **Neutral (Modern Grit):** A range of cool grays for light mode backgrounds and deep charcoals for dark mode.

**Dark Mode Implementation:** Surfaces transition to deep charcoal (#121212). Glassmorphism is applied to overlays and cards using a 10% white stroke and 20px backdrop blur to create depth without visual clutter.

## Typography

The typography strategy balances the geometric impact of **Montserrat** for headlines with the exceptional legibility of **Inter** for commerce-heavy data and body copy.

- **Headlines:** Utilize tight letter-spacing for large displays to create a high-fashion editorial feel.
- **Body:** Maintains generous line heights (1.5x+) to ensure readability across long product descriptions.
- **Labels:** Small caps are used for category headers and utility labels (e.g., "FREE SHIPPING") to provide visual structure without competing with product names.
- **Scaling:** On mobile, display sizes scale down aggressively while maintaining weight to preserve the brand's "bold" personality.

## Layout & Spacing

This design system uses a **Fluid Grid** model based on an 8px base unit. 

- **Desktop:** 12-column grid with 24px gutters. Large hero visuals should span 12 columns, while product cards typically span 3 or 4 columns.
- **Vertical Rhythm:** A significant 120px gap between major homepage sections creates the "Premium" feel seen in high-end fashion editorials.
- **Safe Zones:** Content is contained within a 1280px max-width container, centered on the viewport. 
- **Mobile Reflow:** Cards transition to a 2-column "masonry-lite" or single-stack layout. Margins reduce to 20px to maximize real estate for product imagery.

## Elevation & Depth

Visual hierarchy is managed through **Ambient Shadows** and **Tonal Layers**.

- **Level 1 (Surface):** Default background (#FFFFFF or #121212).
- **Level 2 (Cards):** Soft, diffused shadows (0px 4px 20px rgba(0,0,0,0.05)) in light mode. In dark mode, these use a subtle inner border (1px) and 5% lighter surface tint.
- **Level 3 (Navigation/Modals):** Floating elements use a "High-Depth" shadow (0px 20px 40px rgba(0,0,0,0.12)) and backdrop blur (24px).
- **Interactive State:** On hover, cards scale by 1.02x and shadows deepen to simulate the object physically lifting toward the user.

## Shapes

The shape language is sophisticated and approachable. While the system defaults to a **Rounded** (Level 2) setting, specific container types use exaggerated radii to emphasize softness.

- **Standard Elements (Buttons, Inputs):** 8px (0.5rem) radius.
- **Product Cards:** 16px (1rem) radius for a modern, friendly feel.
- **Feature Banners & Hero Images:** 24px (1.5rem) radius to create distinct visual islands within the layout.
- **Interactive Triggers:** Small circular icons (32px x 32px) for "Add to Wishlist" or "Quick View".

## Components

- **Buttons:** Primary buttons are solid Deep Navy with Heritage Gold text. Hover states swap to a subtle gradient or scale. Secondary buttons use a "Ghost" style with a 1px Navy border.
- **Product Cards:** Must include a high-aspect-ratio image container (3:4), a label-caps category, a Montserrat title, and a price display. The entire card is the hit area for navigation.
- **Input Fields:** Material-inspired with an 8px radius. Active states use a Heritage Gold border (2px) and a subtle glow.
- **Chips/Badges:** Pill-shaped. Used for "Exclusive," "Handcrafted," or "New In." Use Saffron backgrounds with Navy text for maximum contrast.
- **Navigation:** A sticky top bar with glassmorphic background blur. Icons should be thin-stroke (1.5px) for a refined, premium appearance.
- **Shopping Cart:** Slide-out drawer (right) utilizing Level 3 elevation and heavy backdrop blur to keep the user contextually grounded.