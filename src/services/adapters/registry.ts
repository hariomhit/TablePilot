import { AdapterHealth, PaymentAdapter, OcrAdapter, WhatsAppAdapter } from "./types";
import { integrationStatus } from "@/config/features";

export class DemoPaymentAdapter implements PaymentAdapter {
  readonly name = "Demo Hosted Payment Adapter";

  getHealth(): AdapterHealth {
    return {
      name: this.name,
      category: "payment",
      provider: integrationStatus.paymentGateway.provider,
      status: integrationStatus.paymentGateway.status,
      isReady: integrationStatus.paymentGateway.status === "configured",
      notes:
        integrationStatus.paymentGateway.status === "demo_only"
          ? "Simulated payment processing. No actual financial transactions or card deductions occur."
          : "Configured via live payment gateway credentials.",
    };
  }

  async createPaymentIntent(options: { amountPaise: number; orderId: string }): Promise<any> {
    return {
      intentId: `pi_demo_${Date.now()}`,
      status: "demo_mocked",
      provider: "demo",
      amountPaise: options.amountPaise,
    };
  }

  async verifyPaymentSignature(): Promise<boolean> {
    return true;
  }
}

export class DemoOcrAdapter implements OcrAdapter {
  readonly name = "Demo Invoice OCR Adapter";

  getHealth(): AdapterHealth {
    return {
      name: this.name,
      category: "ai_ocr",
      provider: integrationStatus.aiOcr.provider,
      status: integrationStatus.aiOcr.status,
      isReady: integrationStatus.aiOcr.status === "configured",
      notes:
        integrationStatus.aiOcr.status === "demo_only"
          ? "Returns structured demo supplier invoice line items with confidence scores."
          : "Connected to multimodal Vision API.",
    };
  }

  async processInvoiceDocument(): Promise<any> {
    return {
      supplierName: "Metro Cash & Carry India (Demo)",
      invoiceNumber: "INV-2026-9812",
      invoiceDate: new Date().toISOString().split("T")[0],
      isDemo: true,
      confidence: 0.94,
      rawTotalPaise: 1845000,
      items: [
        {
          ingredientName: "Dairy Fresh Paneer",
          quantity: 10,
          unit: "kg",
          ratePaise: 38000,
          taxPaise: 19000,
          totalPaise: 399000,
          confidenceScore: 0.98,
        },
        {
          ingredientName: "Basmati Rice Extra Long",
          quantity: 25,
          unit: "kg",
          ratePaise: 14500,
          taxPaise: 0,
          totalPaise: 362500,
          confidenceScore: 0.95,
        },
      ],
    };
  }
}

export class DemoWhatsAppAdapter implements WhatsAppAdapter {
  readonly name = "Demo WhatsApp Adapter";

  getHealth(): AdapterHealth {
    return {
      name: this.name,
      category: "whatsapp",
      provider: integrationStatus.whatsApp.provider,
      status: integrationStatus.whatsApp.status,
      isReady: integrationStatus.whatsApp.status === "configured",
      notes:
        integrationStatus.whatsApp.status === "demo_only"
          ? "Messages logged locally. No external WhatsApp messages sent without configured provider API tokens."
          : "Connected to WhatsApp Cloud/BSP API.",
    };
  }

  async sendMessage(payload: any): Promise<any> {
    console.info("[Demo WhatsApp Message Dispatched]:", payload);
    return { success: true, messageId: `wa_demo_${Date.now()}`, isDemo: true };
  }
}

export const adapterRegistry = {
  payment: new DemoPaymentAdapter(),
  ocr: new DemoOcrAdapter(),
  whatsapp: new DemoWhatsAppAdapter(),
  getAllHealth(): AdapterHealth[] {
    return [
      this.payment.getHealth(),
      this.ocr.getHealth(),
      this.whatsapp.getHealth(),
      {
        name: "ESC/POS Thermal Network Printer",
        category: "printer",
        provider: "raw_socket",
        status: "demo_only",
        isReady: false,
        notes: "Virtual printer stream ready for KOT dispatch in demo.",
      },
      {
        name: "Hyperlocal Weather Engine",
        category: "weather",
        provider: "open_meteo",
        status: "configured",
        isReady: true,
        notes: "Real-time precipitation and temperature feeds for adaptive dining.",
      },
    ];
  },
};
