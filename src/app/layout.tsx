import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { WorkspaceProvider } from "@/services/demo/WorkspaceContext";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: `${brandConfig.name} — Restaurant OS & Smart QR Platform`,
  description: brandConfig.valueProposition,
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-canvas text-mainText antialiased">
        <AuthProvider>
          <WorkspaceProvider>
            <ToastProvider>{children}</ToastProvider>
          </WorkspaceProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
