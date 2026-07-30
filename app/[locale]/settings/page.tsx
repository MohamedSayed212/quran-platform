import StubPage from "@/Components/StubPage";

export default function Page({ params }: PageProps<"/[locale]/settings">) {
  return <StubPage params={params} titleKey="settings" />;
}
