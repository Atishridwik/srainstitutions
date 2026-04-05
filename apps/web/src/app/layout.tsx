import type { Metadata } from "next";
// v2
import "../index.css";
import Providers from "@/components/providers";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { getToken } from "@/lib/auth-server";
import SchoolHeader from "@/components/school-header";
import WhatsAppButton from "@/components/whatsapp-button";
import GsapInit from "@/components/gsap-init";

export const metadata: Metadata = {
  title: "SRA Little Buds Academy | Premium Kindergarten in Sulur, Tamil Nadu",
  description: "SRA Little Buds Academy is a premium play school in Sulur, Tamil Nadu offering Montessori curriculum, audio-visual learning, and holistic child development. Rated 4.7 ⭐ by parents.",
  keywords: "kindergarten sulur, play school sulur, montessori school tamil nadu, SRA Little Buds Academy",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let token: string | null = null;
  try { token = (await getToken()) ?? null; } catch {}

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ConvexClientProvider initialToken={token}>
          <Providers>
            <SchoolHeader />
            <GsapInit />
            <main className="min-h-screen">
              {children}
            </main>
            <WhatsAppButton />
          </Providers>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
