"use client";

import { useState } from "react";
import Button from "@/src/components/Button";
import PageHeader from "@/src/components/PageHeader";
import DemoSection from "@/src/components/DemoSection";
import Sheet from "@/src/components/Sheet";
import { card, field } from "@/src/components/ui";
import { demoChatSendMessage } from "@/src/api/lupiraWebServerApi";

export default function ChatDemo() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSend() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);
    setReply(null);
    await demoChatSendMessage({ prompt })
      .then((res) => setReply(res.data.reply))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }

  return (
    <>
      <PageHeader
        title="Chat"
        back={{ href: "/demos", label: "← Demos" }}
        intro="Send a single prompt and read the reply. No conversation history."
      />

      <Sheet>
        <div className={`${card} max-w-3xl overflow-hidden`}>
          <DemoSection title="Prompt">
            <div className="space-y-4">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask something..."
                rows={5}
                className={field}
              />
              <Button onClick={handleSend} disabled={loading || !prompt.trim()}>
                {loading ? "Sending…" : "Send"}
              </Button>
            </div>
          </DemoSection>

          {error && (
            <DemoSection title="Error" output>
              <p className="text-danger">{error}</p>
            </DemoSection>
          )}

          {reply && (
            <DemoSection title="Reply" output>
              <pre className="whitespace-pre-wrap font-sans text-fg">
                {reply}
              </pre>
            </DemoSection>
          )}
        </div>
      </Sheet>
    </>
  );
}
