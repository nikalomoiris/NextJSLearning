import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import type { UiTheme } from "@/components/ui-patterns";
import "./globals.css";

function getThemeByClock(date: Date): UiTheme {
  const hour = date.getHours();
  return hour >= 6 && hour < 18 ? "sky" : "sunset";
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Next.js Learning Lab",
  description: "A beginner-friendly app that demonstrates core Next.js concepts.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieThemeMode = cookieStore.get("ui-theme")?.value;
  const cookieResolvedTheme = cookieStore.get("ui-theme-resolved")?.value;

  const initialThemeMode =
    cookieThemeMode === "sky" || cookieThemeMode === "sunset" || cookieThemeMode === "auto"
      ? cookieThemeMode
      : "auto";

  let initialTheme: UiTheme;
  if (
    cookieResolvedTheme === "sky" ||
    cookieResolvedTheme === "sunset" ||
    cookieResolvedTheme === "dark"
  ) {
    initialTheme = cookieResolvedTheme;
  } else if (initialThemeMode === "sky" || initialThemeMode === "sunset") {
    initialTheme = initialThemeMode;
  } else {
    initialTheme = getThemeByClock(new Date());
  }

  return (
    <html
      lang="en"
      data-theme={initialTheme}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider initialTheme={initialTheme} initialThemeMode={initialThemeMode}>
          <div className="pointer-events-none fixed right-4 top-4 z-50">
            <div className="pointer-events-auto">
              <ThemeToggle />
            </div>
          </div>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
