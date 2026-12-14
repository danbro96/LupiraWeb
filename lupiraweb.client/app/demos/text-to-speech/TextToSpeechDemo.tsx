"use client";

import { useEffect, useState } from "react";
import Button from "@/src/components/Button";
import PageHeader from "@/src/components/PageHeader";
import DemoSection from "@/src/components/DemoSection";
import Sheet from "@/src/components/Sheet";
import { card, field } from "@/src/components/ui";
import { demoTextToSpeechGetVoices } from "@/src/api/lupiraWebServerApi";
import type { Voice } from "@/src/api/models";
import { synthesizeSpeech } from "@/src/api/demos";

export default function TextToSpeechDemo() {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [voiceId, setVoiceId] = useState<string>("");
  const [text, setText] = useState("Hello from LupiraWeb.");
  const [speed, setSpeed] = useState(1.0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    demoTextToSpeechGetVoices()
      .then((res) => {
        if (cancelled) return;
        setVoices(res.data);
        if (res.data.length > 0) setVoiceId(res.data[0].id);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  async function handleSynthesize() {
    if (!text.trim() || loading) return;
    setLoading(true);
    setError(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    await synthesizeSpeech({
      text,
      voice: voiceId || undefined,
      speed,
    })
      .then((blob) => setAudioUrl(URL.createObjectURL(blob)))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }

  return (
    <>
      <PageHeader
        title="Text-to-Speech"
        back={{ href: "/demos", label: "← Demos" }}
        intro="Pick a voice, type some text, and play the synthesized audio."
      />

      <Sheet>
        <div className={`${card} max-w-3xl overflow-hidden`}>
          <DemoSection title="Synthesize">
            <div className="space-y-4">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                maxLength={4000}
                className={field}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-sm text-fg-subtle">Voice</span>
                  <select
                    value={voiceId}
                    onChange={(e) => setVoiceId(e.target.value)}
                    className={`${field} p-2`}
                  >
                    {voices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} — {v.language} ({v.gender})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm text-fg-subtle">
                    Speed: {speed.toFixed(2)}×
                  </span>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                </label>
              </div>

              <Button onClick={handleSynthesize} disabled={loading || !text.trim()}>
                {loading ? "Synthesizing…" : "Synthesize"}
              </Button>
            </div>
          </DemoSection>

          {error && (
            <DemoSection title="Error" output>
              <p className="text-danger">{error}</p>
            </DemoSection>
          )}

          {audioUrl && (
            <DemoSection title="Output" output>
              <audio src={audioUrl} controls className="w-full" />
            </DemoSection>
          )}
        </div>
      </Sheet>
    </>
  );
}
