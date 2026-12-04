import type { Metadata } from "next";
import "./globals.css";
import { DemoProvider } from "@/lib/demo-state";

export const metadata: Metadata = {
  title: {
    default: "DigitGAN — Handwritten Digit Generation",
    template: "%s | DigitGAN",
  },
  description:
    "Generate real handwritten digit image samples with a pretrained MNIST DCGAN.",
  keywords: ["GAN", "DCGAN", "MNIST", "Image Generation", "PyTorch", "Deep Learning", "FYP"],
  authors: [{ name: "DigitGAN FYP Team" }],
  openGraph: {
    type: "website",
    title: "DigitGAN — GAN Image Generation Demo",
    description: "Generate handwritten digit images with the pretrained MNIST DCGAN.",
    siteName: "DigitGAN",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
        <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
