export interface BrandConfig {
  name: string;
  tagline: string;
  valueProposition: string;
  colors: {
    canvas: string;
    burgundy: string;
    burgundyHover: string;
    darkSurface: string;
    mainText: string;
    mutedText: string;
    champagne: string;
    roseSurface: string;
    border: string;
    white: string;
  };
  contact: {
    supportEmail: string;
    salesEmail: string;
    phone: string;
    address: {
      line1: string;
      city: string;
      state: string;
      country: string;
      postalCode: string;
    };
  };
  social: {
    twitter: string;
    linkedin: string;
    instagram: string;
    github: string;
  };
  pricing: {
    currency: "INR";
    currencySymbol: "₹";
    starter: {
      monthlyPaise: number;
      yearlyPaisePerMonth: number;
      name: string;
      description: string;
    };
    growth: {
      monthlyPaise: number;
      yearlyPaisePerMonth: number;
      name: string;
      description: string;
    };
    autopilotPro: {
      monthlyPaise: number;
      yearlyPaisePerMonth: number;
      name: string;
      description: string;
    };
  };
  trial: {
    durationDays: number;
    requiresCreditCard: boolean;
    label: string;
  };
}

export const brandConfig: BrandConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "TablePilot",
  tagline:
    process.env.NEXT_PUBLIC_BRAND_TAGLINE || "Your restaurant. Effortlessly run.",
  valueProposition:
    "Delight your guests, coordinate your kitchen, and protect your margins—all from one calm, connected workspace.",
  colors: {
    canvas: "#F8F4EC",
    burgundy: "#790D1B",
    burgundyHover: "#590813",
    darkSurface: "#19090C",
    mainText: "#211A19",
    mutedText: "#716B69",
    champagne: "#B48B4F",
    roseSurface: "#F3E8E7",
    border: "#E8DED5",
    white: "#FFFFFF",
  },
  contact: {
    supportEmail: "support@tablepilot.internal",
    salesEmail: "sales@tablepilot.internal",
    phone: "+91 80 4567 8900",
    address: {
      line1: "128 Indiranagar 100ft Road",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      postalCode: "560038",
    },
  },
  social: {
    twitter: "https://x.com/tablepilot",
    linkedin: "https://linkedin.com/company/tablepilot",
    instagram: "https://instagram.com/tablepilot",
    github: "https://github.com/tablepilot",
  },
  pricing: {
    currency: "INR",
    currencySymbol: "₹",
    starter: {
      name: "Starter",
      description: "Essential QR dining & kitchen order ticket flow for single-outlet restaurants.",
      monthlyPaise: 299900, // ₹2,999/mo
      yearlyPaisePerMonth: 239900, // ₹2,399/mo billed annually
    },
    growth: {
      name: "Growth",
      description: "Full guest QR ordering, KDS, inventory tracking & recipe costing for high-volume venues.",
      monthlyPaise: 699900, // ₹6,999/mo
      yearlyPaisePerMonth: 559900, // ₹5,599/mo billed annually
    },
    autopilotPro: {
      name: "Autopilot Pro",
      description: "Multi-branch, invoice OCR, predictive sourcing, Margin Guard & AI dining.",
      monthlyPaise: 1499900, // ₹14,999/mo
      yearlyPaisePerMonth: 1199900, // ₹11,999/mo billed annually
    },
  },
  trial: {
    durationDays: 14,
    requiresCreditCard: false,
    label: "14-Day Free Trial (No Credit Card Required)",
  },
};
