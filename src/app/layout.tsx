import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/src/components/ui/sonner";
import ErrorBoundary from "@/src/components/error/ErrorBoundary";
import Script from "next/script";
import { ThemeProvider } from "@/src/components/ui/theme-provider"
import { AppSidebar } from "@/src/components/sidebar/app-sidebar"
import { getCurrentUser } from "@/src/actions/user/getUser";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://surgiskills.cl"),
  title: "SurgiSkills",
  description: "Evaluación Quirúrgica Médica: plataforma para el registro y retroalimentación de procedimientos médicos.",
  manifest: "/manifest.json",
  icons: {
    icon: "/Icon.ico",
  },
  openGraph: {
    title: "SurgiSkills",
    description: "Plataforma para evaluación y seguimiento de procedimientos médicos.",
    url: "https://surgiskills.cl",
    siteName: "SurgiSkills",
    images: [
      {
        url: "/Icon.ico",
        width: 1200,
        height: 630,
        alt: "Logo de SurgiSkills",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SurgiSkills",
    description: "Plataforma para evaluación y retroalimentación médica",
    images: ["/Icon.ico"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const user = await getCurrentUser();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/Icon.ico" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ErrorBoundary>
              <AppSidebar user={user}>
                <div className="m-4">
                  {children}
                </div>
                <Toaster />
              </AppSidebar>
          </ErrorBoundary>
          <Script src="/service-worker.js" strategy="afterInteractive" />
      </ThemeProvider>
    </body>
  </html>
  );
}
