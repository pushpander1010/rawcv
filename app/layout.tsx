import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { ResumeProvider } from "@/context/ResumeContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/components/Toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsentManager from "@/components/AdConsent";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "rawcv — Free AI Resume Builder & ATS Checker",
    template: "%s | rawcv",
  },
  description: "Build, analyze, and optimize your resume with AI for free. Get ATS scores, job-description matching, bullet suggestions, cover letters, and PDF downloads without signing up.",
  authors: [{ name: "rawcv", url: "https://www.rawcv.com" }],
  creator: "rawcv",
  publisher: "rawcv",
  metadataBase: new URL("https://www.rawcv.com"),
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico" }],
    apple: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    url: "https://www.rawcv.com",
    title: "rawcv — Free AI Resume Builder & ATS Score Checker",
    description: "Build, analyze, and optimize your resume with AI for free. Get ATS scores, job matching, suggestions, and polished PDF downloads.",
    siteName: "rawcv",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "rawcv — Free AI Resume Builder" }],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "rawcv — Free AI Resume Builder & ATS Score Checker",
    description: "Build, analyze, and optimize your resume with AI for free. No signup required.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

const siteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.rawcv.com/#organization",
      name: "rawcv",
      url: "https://www.rawcv.com",
      logo: { "@type": "ImageObject", url: "https://www.rawcv.com/logo.png", width: 512, height: 512 },
      description: "Free AI-powered resume builder with ATS scoring, job matching, and PDF downloads.",
    },
    {
      "@type": "WebSite",
      "@id": "https://www.rawcv.com/#website",
      name: "rawcv",
      url: "https://www.rawcv.com",
      publisher: { "@id": "https://www.rawcv.com/#organization" },
      description: "Free AI resume builder, ATS score checker, and job-match tools.",
    },
    {
      "@type": "WebApplication",
      "@id": "https://www.rawcv.com/#app",
      name: "rawcv",
      url: "https://www.rawcv.com",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": "https://www.rawcv.com/#organization" },
      description: "Free AI resume builder with ATS scoring, job matching, suggestions, and PDF downloads.",
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var s=localStorage.getItem('rawcv-theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()` }} />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});` }} />
        <script id="rawcv-site-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
      </head>
      <body className={`${inter.variable} ${lora.variable} antialiased`}>
        <ThemeProvider>
          <ResumeProvider>
            <ToastProvider>
              <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-slate-900 focus:px-4 focus:py-3 focus:text-white">Skip to main content</a>
              <Navbar />
              <div id="main-content" tabIndex={-1} className="outline-none">{children}</div>
              <Footer />
              <ConsentManager />
              <Analytics />
            </ToastProvider>
          </ResumeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
