/**
 * TablePilot Third-Party Service Adapters Specification
 * Encapsulates external capabilities (AI, Payments, WhatsApp, Printers)
 * without pretending external vendors are native Firebase features.
 */

import { ServiceStatus } from "@/config/features";

export interface AdapterHealth {
  name: string;
  category: "payment" | "ai_ocr" | "speech" | "whatsapp" | "printer" | "weather";
  provider: string;
  status: ServiceStatus;
  isReady: boolean;
  notes: string;
}

export interface PaymentIntentOptions {
  amountPaise: number;
  orderId: string;
  currency?: "INR";
  receiptEmail?: string;
  customerPhone?: string;
}

export interface PaymentIntentResult {
  intentId: string;
  clientSecret?: string;
  gatewayOrderId?: string;
  status: "created" | "demo_mocked" | "failed";
  provider: string;
}

export interface PaymentAdapter {
  readonly name: string;
  getHealth(): AdapterHealth;
  createPaymentIntent(options: PaymentIntentOptions): Promise<PaymentIntentResult>;
  verifyPaymentSignature(orderId: string, paymentId: string, signature: string): Promise<boolean>;
}

export interface InvoiceOcrItem {
  ingredientName: string;
  quantity: number;
  unit: string;
  ratePaise: number;
  taxPaise: number;
  totalPaise: number;
  confidenceScore: number;
}

export interface InvoiceOcrResult {
  supplierName: string;
  invoiceNumber: string;
  invoiceDate: string;
  items: InvoiceOcrItem[];
  rawTotalPaise: number;
  isDemo: boolean;
  confidence: number;
}

export interface OcrAdapter {
  readonly name: string;
  getHealth(): AdapterHealth;
  processInvoiceDocument(fileBuffer: Buffer | ArrayBuffer, mimeType: string): Promise<InvoiceOcrResult>;
}

export interface WhatsAppMessagePayload {
  toPhoneNumber: string;
  templateName: string;
  parameters: Record<string, string>;
}

export interface WhatsAppAdapter {
  readonly name: string;
  getHealth(): AdapterHealth;
  sendMessage(payload: WhatsAppMessagePayload): Promise<{ success: boolean; messageId?: string; isDemo: boolean }>;
}
