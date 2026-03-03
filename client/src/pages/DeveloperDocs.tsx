import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Loader2 } from "lucide-react";

export default function DeveloperDocs() {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/developer-docs", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.text();
      })
      .then(setHtml)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]" data-testid="page-developer-docs-error">
          <p className="text-muted-foreground">Access denied. Super Admin only.</p>
        </div>
      </AppLayout>
    );
  }

  if (!html) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]" data-testid="page-developer-docs-loading">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="h-[calc(100vh-2rem)] -m-4 md:-m-8" data-testid="page-developer-docs">
        <iframe
          srcDoc={html}
          className="w-full h-full border-0"
          title="Developer Documentation"
          data-testid="iframe-developer-docs"
          sandbox="allow-same-origin"
        />
      </div>
    </AppLayout>
  );
}
