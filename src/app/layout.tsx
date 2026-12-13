import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://jayflux.dev"),
  title: "jayflux.dev — Muhamad Najwan | Full-Stack Software Engineer",
  description:
    "Portfolio of Muhamad Najwan (jayflux.dev) — Final-year Informatics undergraduate (GPA 3.90/4.00) and Full-Stack Engineer building production web applications with Next.js, React, TypeScript, Node.js, and PostgreSQL.",
  openGraph: {
    title: "jayflux.dev — Muhamad Najwan | Full-Stack Software Engineer",
    description:
      "Final-year Informatics undergraduate (GPA 3.90/4.00) and Full-Stack Engineer building production web applications with Next.js, React, TypeScript, Node.js, and PostgreSQL.",
    url: "https://jayflux.dev",
    siteName: "jayflux.dev",
    type: "website",
    images: [
      {
        url: "/avatar-cutout.png",
        width: 1024,
        height: 1024,
        alt: "Muhamad Najwan — jayflux.dev",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "jayflux.dev — Muhamad Najwan | Full-Stack Software Engineer",
    description:
      "Full-Stack Engineer building production web applications with Next.js, React, TypeScript, Node.js, and PostgreSQL.",
    images: ["/avatar-cutout.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&family=JetBrains+Mono:ital,wght@0,400..700;1,400..700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('najwan-theme')||'dark';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased min-h-screen bg-background text-foreground">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
