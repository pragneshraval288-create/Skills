---
name: ui-ux-pro-max
description: >
  Premium UI/UX design system skill for Codora. Implements glassmorphism, 3D WebGL animations, 
  micro-interactions, dark/light theme switching, responsive design with mobile-first approach,
  and state-of-the-art web design patterns. Use this skill when building or reviewing UI components,
  pages, animations, or design system tokens.
---

# UI/UX Pro Max — Premium Design Skill

## Design Philosophy
- **Glassmorphism**: Frosted glass cards with backdrop-filter blur, subtle borders, layered depth
- **Dark-first**: Deep navy/charcoal backgrounds with luminous accent glows (cyan, violet, emerald)
- **Micro-animations**: Hover lift effects, scale transitions, glow pulses, smooth scrolling
- **3D WebGL**: Three.js powered hero backgrounds, particle systems, orbiting rings
- **Typography**: Space Grotesk (display), Inter (body), JetBrains Mono (code), Syne (accent)

## Color System
```
Dark Theme:
  --bg-primary: #07080c
  --accent-cyan: #00f0ff
  --accent-violet: #8b5cf6
  --accent-emerald: #10b981
  --accent-amber: #f59e0b
  --accent-rose: #f43f5e

Light Theme:
  --bg-primary: #faf7f2
  --accent-cyan: #0284c7
  --accent-violet: #6d28d9
  --accent-emerald: #059669
```

## Component Patterns
1. **Glass Cards**: `background: rgba(19,23,36,0.65); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.08)`
2. **Gradient Buttons**: `background: linear-gradient(135deg, var(--accent-cyan), #0099ff); box-shadow: 0 4px 20px rgba(0,240,255,0.22)`
3. **Badge Pills**: Uppercase, letter-spacing 0.08em, subtle bg tint matching accent
4. **Metric Cards**: Icon box + number + label + sublabel, hover lift + glow border
5. **Bento Grid**: CSS Grid with `span` for tall/wide cards, bg images with low opacity

## Animation Guidelines
- Ease: `cubic-bezier(0.16, 1, 0.3, 1)` for silk-smooth transitions
- Hover: `translateY(-4px) scale(1.02)` + border glow + shadow amplification
- Duration: Fast (0.2s), Medium (0.35s), Slow (0.7s)
- Scroll: GSAP ScrollTrigger + Lenis smooth scroll
- Reduced Motion: Respect `prefers-reduced-motion: reduce`

## Responsive Breakpoints
- Desktop: 1280px max-width container
- Tablet: 1024px — collapse nav, adjust grids
- Mobile: 768px — single column, hide complex visualizations

## Accessibility
- WCAG AA contrast ratios
- Focus-visible outlines
- Screen-reader labels on interactive elements
- Keyboard navigable modals and dropdowns
- Semantic HTML5 landmarks
