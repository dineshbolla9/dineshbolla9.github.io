import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/data";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const desc =
  "Dinesh Kumar Bolla, MSc Data Science student at the University of Surrey, focused on data and ML engineering. Three open-source data products: incident analytics, data quality and AI ticket classification.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Dinesh Kumar Bolla · MSc Data Science student · Data & ML engineering",
  description: desc,
  alternates: { canonical: "/" },
  openGraph: { title: "Dinesh Kumar Bolla · Data & AI Engineering portfolio", description: desc, url: SITE, type: "website", images: [{ url: "/img/og.jpg", width: 1200, height: 300 }] },
  twitter: { card: "summary_large_image", title: "Dinesh Kumar Bolla · Data & AI Engineering", description: desc, images: ["/img/og.jpg"] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#060a14" }, { media: "(prefers-color-scheme: light)", color: "#f6f8fc" }],
};

const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})();`;

const reveal = `(function(){if(!('IntersectionObserver' in window)){document.documentElement.classList.add('no-js');return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -40px 0px'});function scan(){document.querySelectorAll('.reveal:not(.in)').forEach(function(el){io.observe(el)})}if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',scan);new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true})})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Dinesh Kumar Bolla",
  jobTitle: "MSc Data Science student",
  url: SITE,
  sameAs: ["https://github.com/dineshbolla9", "https://www.linkedin.com/in/bolla-dinesh-kumar-801982225/"],
  alumniOf: [{ "@type": "CollegeOrUniversity", name: "KL University" }],
  affiliation: { "@type": "CollegeOrUniversity", name: "University of Surrey" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" data-theme="dark" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <script dangerouslySetInnerHTML={{ __html: reveal }} />
      </body>
    </html>
  );
}
