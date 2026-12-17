export interface NavItem {
  title: string;
  href: string;
  description?: string;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const marketingNavigation = {
  main: [
    {
      title: "Features",
      items: [
        {
          title: "Smart QR Ordering",
          href: "/features/qr-ordering",
          description: "Zero-download digital menu and instant guest table ordering.",
        },
        {
          title: "Smart Menu Import",
          href: "/features/menu-import",
          description: "AI-assisted menu digitization from PDF, photo, or spreadsheet.",
        },
        {
          title: "Kitchen Display (KDS)",
          href: "/features/kitchen-display",
          description: "Live station tickets with prep-time pacing and real-time sync.",
        },
        {
          title: "Owner Autopilot",
          href: "/features/owner-autopilot",
          description: "Three-card overview: daily revenue, stock margins, and action radar.",
        },
        {
          title: "Invoice OCR & Cost Delta",
          href: "/features/invoice-ocr",
          description: "Scan supplier bills to track unit-cost fluctuations automatically.",
        },
        {
          title: "Margin Guard",
          href: "/features/margin-guard",
          description: "Recipe-cost monitoring that protects dish margins dynamically.",
        },
        {
          title: "Inventory & Purchasing",
          href: "/features/inventory",
          description: "Batch use-by dates, low-stock triggers, and draft purchase orders.",
        },
        {
          title: "Loyalty & Rewards",
          href: "/features/loyalty",
          description: "5-visit digital stamp cards and margin-protected surprise rewards.",
        },
        {
          title: "Multi-Branch Operations",
          href: "/features/multi-branch",
          description: "Centralized recipes, unified catalog, and branch comparison.",
        },
      ],
    },
    {
      title: "How It Works",
      href: "/how-it-works",
    },
    {
      title: "Industries",
      items: [
        {
          title: "Dine-In Restaurants",
          href: "/industries/restaurants",
          description: "Fine dining and casual eateries aiming for faster turn times.",
        },
        {
          title: "Cafés & Coffee Shops",
          href: "/industries/cafes",
          description: "Rapid counter ordering, loyalty stamps, and quick customization.",
        },
        {
          title: "Bakeries & Patisseries",
          href: "/industries/bakeries",
          description: "Batch expiry management, morning specials, and custom orders.",
        },
        {
          title: "Cloud Kitchens",
          href: "/industries/cloud-kitchens",
          description: "Virtual brands, station load balancing, and high-volume KDS.",
        },
        {
          title: "Fine Dining",
          href: "/industries/fine-dining",
          description: "Tasting menu pacing, sommelier notes, and discreet waiter assistance.",
        },
        {
          title: "Restaurant Groups",
          href: "/industries/groups",
          description: "Multi-entity permissions, centralized supplier purchasing, and group rollups.",
        },
      ],
    },
    {
      title: "Pricing",
      href: "/pricing",
    },
    {
      title: "Careers",
      href: "/careers",
    },
    {
      title: "Contact",
      href: "/contact",
    },
  ],
  auth: {
    signIn: [
      { title: "Owner / Manager", href: "/login" },
      { title: "Kitchen / Staff", href: "/staff-login" },
      { title: "Customer Rewards", href: "/rewards" },
    ],
    startTrial: "/signup",
    demo: "/demo",
  },
  legal: [
    { title: "Terms of Service", href: "/legal/terms" },
    { title: "Privacy Policy", href: "/legal/privacy" },
    { title: "Refund Policy", href: "/legal/refunds" },
    { title: "Cookie Policy", href: "/legal/cookies" },
    { title: "Acceptable Use", href: "/legal/acceptable-use" },
    { title: "Data Requests", href: "/legal/data-requests" },
    { title: "Accessibility", href: "/accessibility" },
  ],
};
