# Slice 10 — UI Polish

## Description

Designer slice focused on visual refinement, responsive layout audit, micro-interactions, textarea improvements, accessibility, and favicon/branding. No new features — purely polish on what exists.

## Dependencies

- **slice-09** (History) — all feature pages exist and are functional

## What It Builds

### Responsive Audit & Fixes

- Test all pages at breakpoints: 320px, 375px, 768px, 1024px, 1440px
- Fix any overflow or layout issues on mobile
- Ensure the sidebar-to-hamburger transition is smooth
- Tailor page: columns stack cleanly on mobile with no horizontal scroll
- History page: cards are full-width on mobile
- Settings page: form fields stack on mobile

### Micro-Interactions

- Button hover/active states with subtle scale transform
- Card hover elevation change (shadow increase)
- Smooth transitions on tab switching (150ms ease)
- Result panel entrance animation (fade + slide from bottom, 200ms)
- Skeleton pulse animations for all loading states
- Toast slide-in from top-right with auto-dismiss

### Textarea Improvements

- Auto-resize textarea height based on content (up to a max)
- Line numbers or line count indicator
- Subtle border color change on focus
- Monospace font option for resume text (small toggle in corner)

### Typography & Spacing

- Consistent heading hierarchy across all pages
- Proper spacing rhythm (using Tailwind's spacing scale)
- Text color contrast meets WCAG AA minimum (4.5:1)
- Muted text for secondary info, proper color contrast

### Accessibility

- All interactive elements have focus-visible outlines
- Proper `aria-label` on icon-only buttons (hamburger, dark mode, copy, delete)
- Skip-to-main-content link
- Sidebar navigation has `<nav>` landmark with `aria-label="Main navigation"`
- Form fields have associated labels (no orphan inputs)
- Status badges have `aria-label` describing the status
- Color is not the only indicator of status (add text or icon alongside)
- Tab trapping in modal dialogs

### Branding

- Favicon: simple "T" lettermark or scissors icon (SVG)
- Page title: "Tailor AI" (set in `index.html`)
- Meta description for the app

### Dark Mode Refinement

- Audit all component colors in dark mode
- Ensure proper contrast ratios in dark mode
- Cards, inputs, and textareas have appropriate dark backgrounds
- No "flash of unstyled content" on load (theme applied before render)

## Tests

### Accessibility Tests

- `a11y.test.tsx` — run axe-core on each page and assert no violations:
  - TailorPage (empty state)
  - TailorPage (with result)
  - HistoryPage (with sessions)
  - HistoryPage (empty state)
  - SettingsPage

### Visual Regression (Manual Checklist)

These are not automated but should be verified:
- [ ] All pages look correct at 320px width
- [ ] All pages look correct at 768px width
- [ ] All pages look correct at 1440px width
- [ ] Dark mode looks correct on all pages
- [ ] No horizontal scroll on any page at any width

## Acceptance Criteria

- [ ] All pages pass responsive audit at all breakpoints
- [ ] Micro-interactions feel smooth and intentional
- [ ] Textareas have improved UX (auto-resize, focus state)
- [ ] All interactive elements are keyboard accessible
- [ ] Focus outlines visible on keyboard navigation
- [ ] Icon-only buttons have aria-labels
- [ ] Color contrast meets WCAG AA
- [ ] Favicon and page title set
- [ ] Dark mode polished with proper contrast
- [ ] axe-core accessibility tests pass on all pages
