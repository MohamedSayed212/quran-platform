import StubPage from "@/Components/StubPage";

export default function Page({ params }: PageProps<"/[locale]/audio">) {
  return <StubPage params={params} titleKey="audio" />;
}
