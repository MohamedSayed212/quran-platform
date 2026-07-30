import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono, Amiri } from "next/font/google";
import "../globals.css";
import AppShell from "@/Components/AppShell";
import { I18nProvider } from "@/Components/I18nProvider";
import { defaultLocale, dir, locales } from "@/lib/i18n/config";
import { getDictionary, hasLocale } from "@/lib/i18n/get-dictionary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

// Applies the saved/system theme before first paint to avoid a flash of the
// wrong theme on these statically prerendered pages. Must stay in sync with
// the theme logic in Components/AppShell.tsx.
const themeInitScript = `
  try {
    var stored = localStorage.getItem("theme");
    var dark = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (dark) document.documentElement.classList.add("dark");
  } catch (e) {}
`;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const dictionary = await getDictionary(
    hasLocale(locale) ? locale : defaultLocale,
  );
  return {
    title: dictionary.metadata.title,
    description: dictionary.metadata.description,
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dictionary = await getDictionary(locale);

  return (
    <html
      lang={locale}
      dir={dir(locale)}
      className={`${geistSans.variable} ${geistMono.variable} ${amiri.variable} h-full antialiased`}
    >
      <body className="bg-paper text-ink">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <I18nProvider locale={locale} dictionary={dictionary}>
          <AppShell>{children}</AppShell>
        </I18nProvider>
      </body>
    </html>
  );
}
