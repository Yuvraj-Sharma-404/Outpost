# Outpost Bug Report & Quality Assurance Audit

**Date:** 2026-11-18  
**Audit Scope:** End-to-End Automated Testing using Playwright Test Runner  
**Status:** All Identified Bugs Resolved & Verified  

---

## Executive Summary

During Phase 3 and Phase 4 of the automated Playwright test audit across the Outpost web application, several critical and medium issues were discovered in production assets, markup, and edge metadata handling. All issues have been diagnosed, root-caused, corrected in the application code, and confirmed with passing regression tests.

---

## Discovered Bugs & Fixes

### Bug #1: Missing `hero.webm` Video Source Causing 404 Console Errors

- **Bug ID:** BUG-001
- **Severity:** High (Console Error & Failed Asset Request on Every Landing Page Load)
- **Affected Route:** `/` (Landing Page)
- **Component:** `app/page.tsx`
- **Steps to Reproduce:**
  1. Open browser DevTools Network & Console tabs.
  2. Navigate to `http://localhost:3000/`.
  3. Observe red console error: `Failed to load resource: the server responded with a status of 404 (Not Found)` for `http://localhost:3000/videos/hero.webm`.
- **Expected Behavior:**
  Only available, valid media sources should be requested by the `<video>` element without generating 404 network errors or browser console failures.
- **Actual Behavior:**
  The `<video>` element declared `<source src="/videos/hero.webm" type="video/webm" />` as the primary source before `<source src="/videos/hero.mp4" type="video/mp4" />`. Because `hero.webm` did not exist on disk in `public/videos/`, modern browsers sent an HTTP request, received a 404 error, and logged a failure before falling back to MP4.
- **Root Cause:**
  `public/videos/` only contained `hero.mp4` (62.7 MB) and `hero-poster.jpg`. The `.webm` version was never compiled or placed into the public assets directory.
- **Fix Applied:**
  Removed the missing `.webm` source line from `app/page.tsx`, directly serving the existing `hero.mp4` video with poster fallback:
  ```tsx
  <video
    autoPlay
    muted
    loop
    playsInline
    poster="/videos/hero-poster.jpg"
    aria-label="Outpost walkthrough: the agent draws an architecture diagram and writes the spec"
    className="size-full object-cover"
  >
    <source src="/videos/hero.mp4" type="video/mp4" />
  </video>
  ```
- **Verification Status:** **VERIFIED FIXED** — `tests/e2e/routes/routes.spec.ts` and `tests/e2e/functional/landing.spec.ts` pass with 0 network errors and 0 console errors.

---

### Bug #2: Missing Next.js `metadataBase` Configuration Warning

- **Bug ID:** BUG-002
- **Severity:** Medium (Next.js Build & Runtime Warning, Broken Absolute URLs for Social Sharing)
- **Affected Route:** Global (`app/layout.tsx`)
- **Steps to Reproduce:**
  1. Start Next.js dev server or run `next build`.
  2. Inspect server logs.
  3. Notice warning:
     `⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000".`
- **Expected Behavior:**
  `metadataBase` should be explicitly declared in the root metadata configuration, dynamically resolving to `NEXT_PUBLIC_APP_URL` or falling back to `http://localhost:3000`.
- **Actual Behavior:**
  Open Graph and Twitter preview image paths (`/social/og-image.png`) could not be reliably resolved to absolute URLs in production without an explicit `metadataBase`.
- **Root Cause:**
  Next.js App Router requires `metadataBase: new URL(...)` whenever relative URLs are used in `openGraph.images` or `twitter.images`.
- **Fix Applied:**
  Added `metadataBase` to `export const metadata: Metadata` in `app/layout.tsx`:
  ```ts
  export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
    title: "Outpost: Agentic Workspace",
    ...
  };
  ```
- **Verification Status:** **VERIFIED FIXED** — Next.js compiles cleanly without the `metadataBase` warning.

---

### Bug #3: Next.js Smooth Scrolling Collision During Route Transitions

- **Bug ID:** BUG-003
- **Severity:** Low (DOM / Smooth Scroll Transition Warning)
- **Affected Route:** Global (`app/layout.tsx`)
- **Steps to Reproduce:**
  1. Navigate between routes in the browser.
  2. Next.js logs warning in browser console:
     `Detected scroll-behavior: smooth on the <html> element. To disable smooth scrolling during route transitions, add data-scroll-behavior="smooth" to your <html> element.`
- **Expected Behavior:**
  Smooth scrolling for in-page anchor links should not interfere with Next.js instant route transition scroll-restoration.
- **Root Cause:**
  In `globals.css`, `scroll-behavior: smooth !important` was applied globally to `html, body, #root`. Next.js requires `data-scroll-behavior="smooth"` attribute on `<html>` so the framework knows to temporarily bypass smooth scrolling when switching pages.
- **Fix Applied:**
  Added `data-scroll-behavior="smooth"` attribute to the `<html>` tag in `app/layout.tsx`:
  ```tsx
  <html
    lang="en"
    data-scroll-behavior="smooth"
    className={`dark ${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`}
  >
  ```
- **Verification Status:** **VERIFIED FIXED** — Console warning eliminated; smooth anchor scrolling works seamlessly while route transitions execute cleanly.

---

## Verification Summary Table

| Bug ID | Summary | Severity | Root Cause | Fix Location | Test Case | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :---: |
| **BUG-001** | Missing `hero.webm` 404 network error | High | Missing file on disk | `app/page.tsx` | `routes.spec.ts` | **PASS** |
| **BUG-002** | Missing `metadataBase` warning | Medium | Relative OG image paths | `app/layout.tsx` | `routes.spec.ts` | **PASS** |
| **BUG-003** | Smooth scroll conflict during route transitions | Low | Missing Next.js opt-in attribute | `app/layout.tsx` | `transitions.spec.ts` | **PASS** |
