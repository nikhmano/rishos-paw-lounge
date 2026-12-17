import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { MetaPixel } from "@/components/tracking/meta-pixel";
import { business } from "@/content/site";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const title = "Pet Boarding in Kengeri with a Pool & 24/7 Vet | Risho's Paw Lounge";
const description =
  "Dog and cat boarding and day care in Doddabele, Kengeri, Bengaluru. A dog pool, a big lawn, no cages and an in-house vet on site 24/7. Rated 5.0 on Google. Book a free visit.";

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title,
  description,
  applicationName: business.name,
  alternates: { canonical: "/" },
  keywords: [
    "pet boarding Kengeri",
    "dog boarding Bangalore",
    "dog boarding near me",
    "cat boarding Bangalore",
    "dog day care Kengeri",
    "pet resort Bangalore",
    "dog boarding with swimming pool Bangalore",
    "pet boarding Mysore Road",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: business.name,
    title,
    description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The dog pool and lawn at Risho's Paw Lounge" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#1c2c6b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: mark the homepage for its motion layer, and make its text
            unselectable and uncopyable (owner's call; form fields stay usable).
            Also drops the comment and line breaks a host injects into <head> (Netlify's free plan
            adds one); React would otherwise treat them as a hydration mismatch and re-render the page. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{for(var n=document.head.firstChild;n;){var x=n.nextSibling;if(n.nodeType===8||(n.nodeType===3&&!n.data.trim()))n.remove();n=x}}catch(e){}try{if(location.pathname==="/"){document.documentElement.classList.add("no-copy");var f=function(e){var t=e.target;if(!(t&&t.closest&&t.closest("input,textarea,[contenteditable]")))e.preventDefault()};document.addEventListener("copy",f);document.addEventListener("cut",f)}}catch(e){}try{if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.classList.add("m")}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-sun focus:px-5 focus:py-3 focus:font-semibold focus:text-navy-deep"
        >
          Skip to content
        </a>
        {children}
        <MetaPixel />
      </body>
    </html>
  );
}
