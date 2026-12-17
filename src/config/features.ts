export type ServiceStatus =
  | "configured"
  | "requires_credentials"
  | "demo_only"
  | "unavailable";

export interface FeatureFlagConfig {
  smartMenuImport: boolean;
  kitchenSync: boolean;
  marginGuard: boolean;
  voiceAssistant: boolean;
  invoiceOcr: boolean;
  loyaltyStamps: boolean;
  reelMenuDiscovery: boolean;
  groupDining: boolean;
  multiBranch: boolean;
  weatherAdaptation: boolean;
  predictiveSourcing: boolean;
}

export const featureFlags: FeatureFlagConfig = {
  smartMenuImport: true,
  kitchenSync: true,
  marginGuard: true,
  voiceAssistant: true,
  invoiceOcr: true,
  loyaltyStamps: true,
  reelMenuDiscovery: true,
  groupDining: true,
  multiBranch: true,
  weatherAdaptation: true,
  predictiveSourcing: true,
};

export interface IntegrationStatusConfig {
  paymentGateway: {
    provider: "razorpay" | "stripe" | "demo";
    status: ServiceStatus;
    configured: boolean;
  };
  aiOcr: {
    provider: "google_cloud_vision" | "gemini" | "demo";
    status: ServiceStatus;
    configured: boolean;
  };
  whatsApp: {
    provider: "gupshup" | "twilio" | "meta" | "demo";
    status: ServiceStatus;
    configured: boolean;
  };
  thermalPrinter: {
    provider: "esc_pos" | "demo";
    status: ServiceStatus;
    configured: boolean;
  };
}

export const integrationStatus: IntegrationStatusConfig = {
  paymentGateway: {
    provider: (process.env.PAYMENT_GATEWAY_PROVIDER as any) || "demo",
    status:
      process.env.NEXT_PUBLIC_APP_MODE === "connected" &&
      process.env.PAYMENT_GATEWAY_KEY_ID
        ? "configured"
        : process.env.NEXT_PUBLIC_APP_MODE === "demo"
        ? "demo_only"
        : "requires_credentials",
    configured: Boolean(
      process.env.NEXT_PUBLIC_APP_MODE === "connected" &&
        process.env.PAYMENT_GATEWAY_KEY_ID
    ),
  },
  aiOcr: {
    provider: (process.env.OCR_AI_PROVIDER as any) || "demo",
    status:
      process.env.NEXT_PUBLIC_APP_MODE === "connected" &&
      process.env.GEMINI_API_KEY
        ? "configured"
        : process.env.NEXT_PUBLIC_APP_MODE === "demo"
        ? "demo_only"
        : "requires_credentials",
    configured: Boolean(
      process.env.NEXT_PUBLIC_APP_MODE === "connected" &&
        process.env.GEMINI_API_KEY
    ),
  },
  whatsApp: {
    provider: (process.env.WHATSAPP_PROVIDER as any) || "demo",
    status:
      process.env.NEXT_PUBLIC_APP_MODE === "connected" &&
      process.env.WHATSAPP_API_TOKEN
        ? "configured"
        : process.env.NEXT_PUBLIC_APP_MODE === "demo"
        ? "demo_only"
        : "requires_credentials",
    configured: Boolean(
      process.env.NEXT_PUBLIC_APP_MODE === "connected" &&
        process.env.WHATSAPP_API_TOKEN
    ),
  },
  thermalPrinter: {
    provider: "demo",
    status: "demo_only",
    configured: false,
  },
};
