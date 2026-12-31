import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PortfolioProvider } from "@/components/portfolio-provider";
import { RibbonCanvas } from "@/components/ribbon-canvas";
import { CustomCursor } from "@/components/custom-cursor";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  return {
    title: `${data.profile.name} | ${data.profile.role}`,
    description: data.profile.heroSummary,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialData = await getPortfolioData();

  return (
    <html lang="en" suppressHydrationWarning className={montserrat.variable}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <PortfolioProvider initialData={initialData}>
            <RibbonCanvas />
            <CustomCursor />
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </PortfolioProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
