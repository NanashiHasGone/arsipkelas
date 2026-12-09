import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/hooks/useToast";
import { RoleProvider } from "@/hooks/useRole";
import { ArsipProvider } from "@/hooks/useArsip";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BottomBar } from "@/components/layout/BottomBar";
import { Footer } from "@/components/layout/Footer";
import { AddFab } from "@/components/layout/AddFab";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ArsipKelas — Arsip materi dan tugas kelas",
    template: "%s — ArsipKelas",
  },
  description:
    "Indeks materi dan tenggat tugas per mata kuliah. Data kelas tersimpan di browser perangkat ini.",
  applicationName: "ArsipKelas",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

const themeScript = `(function(){try{var t=localStorage.getItem("arsipkelas:theme");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${sans.variable} ${mono.variable} font-sans antialiased`}>
        <a href="#konten" className="skip-link">
          Lewati ke konten
        </a>
        <ToastProvider>
          <RoleProvider>
            <ArsipProvider>
              <SiteHeader />
              <main
                id="konten"
                className="mx-auto w-full max-w-shell px-4 pb-24 pt-5 sm:px-6 sm:pt-8 md:pb-16"
              >
                {children}
              </main>
              <Footer />
              <BottomBar />
              <AddFab />
            </ArsipProvider>
          </RoleProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
