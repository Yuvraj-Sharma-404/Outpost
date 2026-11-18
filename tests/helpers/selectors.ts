/**
 * Centralized selectors for Outpost UI components.
 */
export const SELECTORS = {
  header: {
    root: "header",
    logoLink: "header a[href='/'], header a[href='/dashboard']",
    logoImage: "header img[alt='Outpost']",
    navLinks: {
      product: "header nav a[href='#product']",
      howItWorks: "header nav a[href='#how-it-works']",
      pricing: "header nav a[href='#pricing']",
    },
    signInButton: "header button:has-text('Sign in')",
    getStartedButton: "header button:has-text('Get started')",
    dashboardButton: "header a:has-text('Dashboard')",
  },
  landing: {
    heroHeading: "h1",
    heroSubheading: "p.text-muted-foreground",
    startBuildingBtn: "a:has-text('Start building free')",
    seeHowItWorksBtn: "a:has-text('See how it works')",
    heroVideo: "video",
    pricingSection: "#pricing",
    howItWorksSection: "#how-it-works",
    productSection: "#product",
  },
  curtain: {
    container: "[aria-hidden]",
    progressBar: ".relative.h-1\\.5.w-48",
  },
  shared: {
    viewOnlyBadge: "header :has-text('View only')",
    headerTitle: "header span.font-medium",
    docContainer: ".overflow-y-auto",
  },
};
