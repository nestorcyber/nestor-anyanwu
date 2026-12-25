# Agent Workspace Instructions

## UI Styling & Design Rules
1. **No Pill Badges:** Never use pill badges or `rounded-full` text badges across any page.
2. **Universal Corner Radius:** Use `rounded-2xl` (`5px` via `--radius: 5px` in `app/globals.css`) for all curved corners throughout the project (cards, containers, buttons, dialogs, inputs). Do not use `rounded-3xl`, `rounded-xl`, `rounded-lg`, `rounded-md`, or `rounded-sm`.
3. **Brand Blue:** Primary blue is strictly `#0056D2`, hover blue is `#0044a8`.
4. **Typography:** All typography (headings, body, display, and UI) must be picked from `app/globals.css` via the global CSS font tokens (`--font-global`, `--font-sans`, `--font-heading`, `--font-display`) rather than hardcoding font families in components or layouts. Nav bar links use Title Case and bold formatting.

## Animation & Smooth Scrolling Architecture
See `docs/ANIMATIONS.md` for the complete reference. Always follow these rules:
1. **Strict Library Separation:**
   - **Lenis** handles global smooth scrolling only (centralized in `components/motion/smooth-scroll-provider.tsx`, mounted on public routes via `components/site-shell.tsx`, excluded from `/admin`).
   - **GSAP + ScrollTrigger** handles hero timelines, scroll-triggered section/list reveals, image reveals, and subtle desktop-only parallax (via `lib/motion/gsap.ts` and `components/motion/`).
   - **Framer Motion** handles component-level UI interactions (navigation drawer, active tab/nav `layoutId` indicators, category filtering, card hover/tap states, and lightweight opacity route transitions).
   - Never allow GSAP and Framer Motion to animate the same DOM element.
2. **Reuse Primitives:** Prefer `<ScrollReveal>`, `<StaggerGroup>`, and `<ImageReveal>` from `@/components/motion` over ad-hoc ScrollTriggers. Always clean up GSAP animations with `gsap.context()` or `gsap.matchMedia()` `.revert()`.
3. **Preserve Sticky & Accessibility:** Never add persistent `transform` to full-page wrappers (breaks `position: sticky`), always respect `prefers-reduced-motion`, and never hide content in SSR HTML if JS fails. Pause/resume Lenis via `useSmoothScroll()` when opening scroll-locked modals or drawers and mark scrollable overlay regions with `data-lenis-prevent`.
