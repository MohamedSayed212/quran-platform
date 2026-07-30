import StubPage from "@/Components/StubPage";

export default function Page({ params }: PageProps<"/[locale]/tafsir">) {
  return <StubPage params={params} titleKey="tafsir" />;
}
