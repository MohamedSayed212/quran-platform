import StubPage from "@/Components/StubPage";

export default function Page({ params }: PageProps<"/[locale]/chat-assistant">) {
  return <StubPage params={params} titleKey="chatAssistant" />;
}
