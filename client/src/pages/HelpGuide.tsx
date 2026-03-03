import { AppLayout } from "@/components/layout/AppLayout";

export default function HelpGuide() {
  return (
    <AppLayout>
      <div className="h-[calc(100vh-2rem)] -m-4 md:-m-8" data-testid="page-help-guide">
        <iframe
          src="/help-guide.html"
          className="w-full h-full border-0"
          title="Help Guide"
          data-testid="iframe-help-guide"
        />
      </div>
    </AppLayout>
  );
}
