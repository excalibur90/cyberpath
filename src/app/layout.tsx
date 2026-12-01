import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CommandPalette } from "@/components/CommandPalette";
import { Nav } from "@/components/Nav";
import { Overlays } from "@/components/Overlays";
import { ProgressProvider } from "@/components/ProgressProvider";
import { THEME_SCRIPT } from "@/components/ThemeToggle";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CyberPath",
  description: "Apprendre la cybersécurité pas à pas, avec un tuteur IA, une veille intégrée et un guide des certifications.",
  // Ajoutée à l'écran d'accueil de l'iPhone, l'application s'ouvre en plein écran, sans la barre de Safari.
  appleWebApp: { capable: true, title: "CyberPath", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

// viewport-fit=cover : sur iPhone, la page occupe tout l'écran et respecte les zones sûres (encoche, barre d'accueil).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Le thème est appliqué par un script avant l'hydratation : l'attribut peut donc différer du rendu serveur.
    <html lang="fr" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/* Certaines extensions (ColorZilla…) ajoutent des attributs à <body> avant l'hydratation. */}
      <body suppressHydrationWarning className="min-h-full font-sans">
        <ProgressProvider>
          <div className="flex min-h-screen flex-col md:flex-row">
            <Nav />
            <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 md:px-12 md:py-14">
              <div className="mx-auto max-w-4xl">{children}</div>
            </main>
          </div>
          <CommandPalette />
          <Overlays />
        </ProgressProvider>
      </body>
    </html>
  );
}
