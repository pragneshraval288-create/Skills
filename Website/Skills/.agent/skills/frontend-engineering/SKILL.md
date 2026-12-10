---
name: frontend-engineering
description: >
  Frontend engineering skill for Codora. Covers vanilla JavaScript architecture, Three.js WebGL 
  scenes, GSAP/ScrollTrigger animations, Lenis smooth scrolling, i18n multi-language support,
  component lifecycle patterns, modal/drawer systems, and progressive enhancement.
  Use when building, reviewing, or debugging frontend components, animations, or interactions.
---

# Frontend Engineering Skill

## Architecture Pattern
- IIFE module pattern for encapsulation
- Event-driven initialization on DOMContentLoaded
- Component functions: `initComponent()` → setup listeners → render
- State management via module-scoped variables

## Three.js Scene Setup
```javascript
// Scene → Camera → Renderer → Objects → Lights → Animation Loop
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, w/h, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
// Object hierarchy: Groups → Meshes → Points → Rings
// Animation: requestAnimationFrame with Clock.getDelta()
// Interaction: Mouse parallax, scroll-driven camera dolly
```

## GSAP Animation Patterns
- ScrollTrigger for section reveals
- Timeline sequences for coordinated animations
- Ease: `power3.out` for natural motion
- Scrub animations tied to scroll position

## i18n System
- Dictionary object per language (en, hinglish, hi, gu)
- `data-i18n` attributes on HTML elements
- `setLanguage(lang)` function updates all elements
- Language selector dropdown with event listener

## Component Lifecycle
1. Initialize on DOMContentLoaded
2. Cache DOM references
3. Bind event listeners
4. Set initial state
5. Render/update on state change
6. Cleanup on destroy (if SPA)

## Modal System
- `.modal-overlay` with `.open` class toggle
- Backdrop click to close
- Escape key handler
- Focus trap (accessibility)
- Transform animation on open/close

## Code Editor Pattern
- `<textarea>` with monospace font
- Line numbers sidebar
- Language tab switching
- Simulated sandbox execution with staged output
- Status badge updates

## Performance Guidelines
- Lazy load heavy assets (Three.js, images)
- Use `passive: true` for scroll/touch listeners
- Debounce resize handlers
- `will-change` for animated properties
- Limit Three.js particle count based on device capability
