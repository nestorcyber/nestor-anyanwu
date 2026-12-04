# Portfolio Animation & Smooth Scrolling Architecture

This document describes the motion, smooth-scrolling, and interaction architecture used across the portfolio. Every library has a dedicated responsibility so animations remain smooth, accessible, maintainable, and conflict-free.

---

## 1. Libraries & Responsibilities

| Library | Responsibility | Where Used |
| --- | --- | --- |
| **Lenis** (`lenis`) | Global smooth scrolling, wheel/trackpad/touch physics, smooth `#anchor` scrolling, and ScrollTrigger sync | Centralized in `components/motion/smooth-scroll-provider.tsx` (mounted via `components/site-shell.tsx` on public routes only; excluded from `/admin`) |
| **GSAP + ScrollTrigger** (`gsap`) | Choreographed hero entrance timelines, scroll-triggered section & card reveals, staggered list/grid entrances, image clip-path reveals, and subtle desktop-only parallax | Centralized in `lib/motion/gsap.ts` and `components/motion/{scroll-reveal,stagger-group,image-reveal}.tsx`, plus hero components |
| **Framer Motion** (`framer-motion`) | Component-level UI micro-interactions: navigation drawer & backdrop transitions, animated active nav & filter indicators (`layoutId`), project category filtering layout transitions, card hover/tap physics, and lightweight route opacity transitions | `components/navigation.tsx`, `components/portfolio/project-library.tsx`, `components/shared/project-card.tsx`, `components/motion/page-transition.tsx` |

### Strict Separation Rule
**Never attach GSAP and Framer Motion to the same DOM element.**
- If a grid or section uses GSAP (`ScrollReveal` / `StaggerGroup`) for its scroll entrance, keep GSAP on the outer container/wrapper and Framer Motion on the inner interactive card or button (or let GSAP clear inline `transform,opacity` via `clearProps: "transform,opacity"` on completion).
- Never apply a persistent CSS `transform` on a full-page ancestor (e.g., `PageTransition` animates `opacity` only), so `position: sticky` elements (such as the lapped project folders in `FeaturedProjectsShowcase`) continue to work reliably.

---

## 2. Centralized Lenis Configuration

Lenis is initialized once inside `components/motion/smooth-scroll-provider.tsx`:

- **Duration**: `1.05s`
- **Easing**: `(t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))` (responsive expo-out curve)
- **Wheel / Touch**: `smoothWheel: true`, `wheelMultiplier: 0.95`, `touchMultiplier: 1.2`, `syncTouch: false` (native touch momentum preserved on mobile)
- **GSAP Ticker Integration**: `autoRaf: false` — Lenis is driven directly by `gsap.ticker.add((time) => lenis.raf(time * 1000))` with `gsap.ticker.lagSmoothing(0)`, and calls `ScrollTrigger.update` on every Lenis `scroll` event.
- **Anchor Links**: Same-page `#section` links are intercepted and scrolled via `lenis.scrollTo(target, { offset: -96 })` to account for the fixed floating navbar.
- **Route Changes**: On Next.js `pathname` change, scroll resets cleanly to top (or scrolls to `window.location.hash` if present) and triggers `ScrollTrigger.refresh()` after paint.
- **Drawer / Modal Scroll Locking**: `useSmoothScroll()` exposes `{ lenis, scrollTo, stop, start }`. Overlays like `Navigation` call `stop()` while open and `start()` on close, and add `data-lenis-prevent` to scrollable inner regions.
- **Admin Isolation**: `SiteShell` returns raw `children` for `/admin/*` routes, so Lenis, GSAP, and Framer Motion are not mounted on the CMS dashboard.

---

## 3. GSAP & ScrollTrigger Setup

Plugin registration and shared motion tokens live in `lib/motion/gsap.ts`:

- `registerGsapPlugins()` registers `ScrollTrigger` once on the client and sets `ScrollTrigger.config({ ignoreMobileResize: true })`.
- `MOTION_EASE`: `reveal: "power3.out"`, `smooth: "power2.out"`, `framer: [0.22, 1, 0.36, 1]`.
- `MOTION_DURATION`: `fast: 0.35`, `normal: 0.65`, `slow: 0.85`, `hero: 0.9`.
- `MOTION_STAGGER`: `tight: 0.05`, `normal: 0.08`, `relaxed: 0.12`.

All GSAP effects use `gsap.context()` or `gsap.matchMedia()` inside `useEffect` and call `.revert()` on unmount so ScrollTriggers, timelines, and inline styles are cleaned up cleanly during route transitions.

---

## 4. Reusable Motion Primitives

Imported from `@/components/motion`:

1. **`ScrollReveal`**:
   - Scroll-triggered entrance (`fade-up`, `fade-in`, `slide-left`, `slide-right`, `scale-in`).
   - Reduces travel distance and duration automatically on mobile (`< 768px`) via `gsap.matchMedia()`.
   - Clears `transform,opacity` on completion.
2. **`StaggerGroup`**:
   - Scroll-triggered staggered reveal for card grids, value lists, experience rows, and footer columns.
   - Targets `[data-stagger-item]` descendants if present, otherwise direct children.
3. **`ImageReveal`**:
   - Subtle rounded `clipPath` + vertical settle reveal for featured images.
   - Optional `parallax` prop enables desktop-only (`>= 1024px`) scrubbed parallax on the inner `<img>`.
4. **`PageTransition`**:
   - Subtle `opacity` settle (`0.94 -> 1`, `0.24s`) on route change without blocking navigation or breaking `position: sticky`.
5. **`SmoothScrollProvider` & `useSmoothScroll`**:
   - Global Lenis + `<MotionConfig reducedMotion="user">` provider and hook.
6. **`OverlayScrollbar`**:
   - Full-screen floating overlay scrollbar on desktop public routes (hides native browser scrollbar gutter via `html.overlay-scrollbar-active`, auto-reveals on scroll or right-edge hover, fades out when idle, and supports smooth thumb dragging and track clicking integrated with Lenis).

---

## 5. Reduced Motion & Accessibility

- **CSS**: `app/globals.css` includes `@media (prefers-reduced-motion: reduce)` which disables CSS transitions, keyframes, and marquees.
- **Lenis**: `SmoothScrollProvider` checks `window.matchMedia("(prefers-reduced-motion: reduce)")` on mount and listens for live changes. When reduced motion is enabled, Lenis is destroyed and native browser scrolling is used.
- **GSAP**: Every GSAP hook checks `prefersReducedMotion()` before creating timelines or ScrollTriggers. When enabled, elements render immediately in their final visible state.
- **Framer Motion**: `<MotionConfig reducedMotion="user">` wraps all public routes in `SmoothScrollProvider`.
- **Progressive Enhancement**: Content renders visible in SSR HTML without `opacity-0` utility classes. If JavaScript or animation libraries fail to initialize, all text, images, and links remain fully readable and interactive.

---

## 6. Performance Guidelines

- Animate GPU-composited properties only (`transform`, `opacity`, `clip-path`). Avoid animating `width`, `height`, `top`, `left`, or `margin` on scroll.
- Keep ScrollTrigger reveals `once: true` so elements don't repeatedly re-trigger or hold active listeners after entering.
- Reserve scrubbed parallax strictly for desktop viewports (`min-width: 1024px`) via `gsap.matchMedia()`.
- Keep hero images with `priority` and `fetchPriority="high"` so entrance animations never delay Largest Contentful Paint (LCP).
- Always revert `gsap.context()` / `gsap.matchMedia()` in `useEffect` cleanup functions to prevent memory leaks across client-side navigations.

---

## 7. Adding Future Animations

1. **Need a section or heading reveal?** Wrap it in `<ScrollReveal>` from `@/components/motion`.
2. **Need a grid or list entrance?** Wrap the grid container in `<StaggerGroup>`.
3. **Need an image reveal or subtle desktop parallax?** Wrap the image frame in `<ImageReveal>` (with optional `parallax`).
4. **Need hover/tap/menu/filter/modal micro-interactions?** Use `framer-motion` (`motion.*`, `AnimatePresence`, `layoutId`) on the interactive component, keeping it separate from any GSAP-controlled DOM node.
5. **Need to lock scroll in a new modal/lightbox?** Call `const { stop, start } = useSmoothScroll()` and add `data-lenis-prevent` to scrollable regions inside the overlay.
