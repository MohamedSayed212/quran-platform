import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Dictionary } from "@/lib/i18n/get-dictionary";

type StubPageProps = {
  params: Promise<{ locale: string }>;
  titleKey: keyof Dictionary["pages"];
};

/**
 * Shared placeholder for sections that are not implemented yet.
 * Renders the section's localized name inside the app shell.
 */
export default async function StubPage({ params, titleKey }: StubPageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dictionary = await getDictionary(locale);

  return (
    <div className="flex h-full items-center justify-center bg-[#F9F7F2] font-['JetBrains_Mono',_monospace] text-sm text-[#706F6C]">
      {dictionary.pages[titleKey]}
    </div>
  );
}
