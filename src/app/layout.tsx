import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Home, Scale, LogOut } from "lucide-react";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";
import { ThemeProvider, themeInitScript } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getCurrentUser } from "@/lib/auth/session";
import { logoutAction } from "@/lib/auth/actions";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mis pisos en alquiler",
  description: "Gestor y comparador personal de pisos para alquilar",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const currentUser = await getCurrentUser();

  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col antialiased bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ThemeProvider>
          <ToastProvider>
            {currentUser && (
              <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
                <nav className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between">
                  <Link
                    href="/dashboard"
                    className="font-semibold text-slate-900 flex items-center gap-2 dark:text-white"
                  >
                    <span aria-hidden>🏠</span> Nuestro alquiler
                  </Link>
                  <div className="flex items-center gap-1 text-sm">
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Home className="h-4 w-4" /> Dashboard
                    </Link>
                    <Link
                      href="/comparador"
                      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Scale className="h-4 w-4" /> Comparar
                    </Link>
                    <span className="hidden sm:inline ml-2 pl-3 border-l border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      Hola, {currentUser} 👋
                    </span>
                    <form>
                      <button
                        type="submit"
                        formAction={logoutAction}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <LogOut className="h-4 w-4" /> Cerrar sesion
                      </button>
                    </form>
                    <span className="ml-1 pl-1 border-l border-slate-200 dark:border-slate-800">
                      <ThemeToggle />
                    </span>
                  </div>
                </nav>
              </header>
            )}
            <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
              {children}
            </main>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
