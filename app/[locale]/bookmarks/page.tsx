import StubPage from "@/Components/StubPage";

export default function Page({ params }: PageProps<"/[locale]/bookmarks">) {
  return <StubPage params={params} titleKey="bookmarks" />;
}
