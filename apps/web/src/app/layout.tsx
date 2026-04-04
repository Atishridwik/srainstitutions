import type { Metadata } from "next";
import "../index.css";

export const metadata: Metadata = {
  title: "SRA Little Buds Academy | Premium Kindergarten in Sulur, Tamil Nadu",
  description: "SRA Little Buds Academy is a premium play school in Sulur, Tamil Nadu offering Montessori curriculum, audio-visual learning, and holistic child development. Rated 4.7 ⭐ by parents.",
  keywords: "kindergarten sulur, play school sulur, montessori school tamil nadu, SRA Little Buds Academy",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Lazy imports to prevent build-time crashes
  const { ConvexClientProvider } = await import("@/components/ConvexClientProvider");
  const { default: Providers } = await import("@/components/providers");
  const { default: SchoolHeader } = await import("@/components/school-header");
  const { default: WhatsAppButton } = await import("@/components/whatsapp-button");
  const { default: GsapInit } = await import("@/components/gsap-init");
  const { getToken } = await import("@/lib/auth-server");

  let token: string | null = null;
  try { token = await getToken(); } catch {}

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
