"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/src/components/Button";
import PageHeader from "@/src/components/PageHeader";
import DemoSection from "@/src/components/DemoSection";
import Sheet from "@/src/components/Sheet";
import { card } from "@/src/components/ui";
import {
  demoVisionCaption,
  demoVisionDetect,
  demoVisionOcr,
} from "@/src/api/lupiraWebServerApi";
import type { Detection } from "@/src/api/models";

type Task = "caption" | "ocr" | "detect";

interface CaptionResult { kind: "caption"; caption: string }
interface OcrResult { kind: "ocr"; text: string }
interface DetectResult { kind: "detect"; items: Detection[] }
type Result = CaptionResult | OcrResult | DetectResult;

async function runVisionTask(task: Task, image: File): Promise<Result> {
  if (task === "caption") {
    const res = await demoVisionCaption({ image });
    return { kind: "caption", caption: res.data.caption };
  }
  if (task === "ocr") {
    const res = await demoVisionOcr({ image });
    return { kind: "ocr", text: res.data.text };
  }
  const res = await demoVisionDetect({ image });
  return { kind: "detect", items: res.data.items };
}

export default function VisionDemo() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [task, setTask] = useState<Task>("caption");
  const [result, setResult] = useState<Result | null>(null);
  const [imgDims, setImgDims] = useState<{ w: number; h: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(f ? URL.createObjectURL(f) : null);
    setResult(null);
    setImgDims(null);
    setError(null);
  }

  async function handleSubmit() {
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    await runVisionTask(task, file)
      .then(setResult)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }

  return (
    <>
      <PageHeader
        title="Vision"
        back={{ href: "/demos", label: "← Demos" }}
        intro="Upload an image and run a caption, OCR, or object-detection task."
      />

      <Sheet>
        <div className={`${card} max-w-3xl overflow-hidden`}>
          <DemoSection title="Image">
            <div className="space-y-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-fg-subtle file:mr-4 file:rounded-lg file:border-0 file:bg-accent file:px-4 file:py-2 file:font-semibold file:text-on-accent file:hover:bg-link"
              />

              {previewUrl && (
                <div className="relative inline-block">
                  <img
                    ref={imgRef}
                    src={previewUrl}
                    alt="Preview"
                    onLoad={(e) =>
                      setImgDims({
                        w: e.currentTarget.naturalWidth,
                        h: e.currentTarget.naturalHeight,
                      })
                    }
                    className="max-h-96 rounded border border-line"
                  />
                  {result?.kind === "detect" && imgDims && (
                    <svg
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      viewBox={`0 0 ${imgDims.w} ${imgDims.h}`}
                      preserveAspectRatio="none"
                    >
                      {result.items.map((d, i) => {
                        const { x1, y1, x2, y2 } = d;
                        return (
                          <g key={i}>
                            <rect
                              x={x1}
                              y={y1}
                              width={x2 - x1}
                              height={y2 - y1}
                              fill="none"
                              className="stroke-link"
                              strokeWidth={Math.max(2, imgDims.w / 300)}
                            />
                            <text
                              x={x1}
                              y={Math.max(y1 - 4, 12)}
                              className="fill-link"
                              fontSize={Math.max(12, imgDims.w / 50)}
                            >
                              {d.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )}
                </div>
              )}
            </div>
          </DemoSection>

          <DemoSection title="Task">
            <div className="space-y-4">
              <div className="flex gap-2">
                {(["caption", "ocr", "detect"] as Task[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTask(t)}
                    aria-pressed={task === t}
                    className={`rounded-lg px-3 py-1 text-sm transition-colors ${
                      task === t
                        ? "bg-accent font-semibold text-on-accent"
                        : "bg-surface-raised text-fg-muted hover:text-fg"
                    }`}
                  >
                    {t === "caption" ? "Caption" : t === "ocr" ? "OCR" : "Detect"}
                  </button>
                ))}
              </div>

              <Button onClick={handleSubmit} disabled={!file || loading}>
                {loading ? "Running…" : "Run"}
              </Button>
            </div>
          </DemoSection>

          {error && (
            <DemoSection title="Error" output>
              <p className="text-danger">{error}</p>
            </DemoSection>
          )}

          {result?.kind === "caption" && (
            <DemoSection title="Caption" output>
              <p className="text-fg">{result.caption}</p>
            </DemoSection>
          )}

          {result?.kind === "ocr" && (
            <DemoSection title="Extracted Text" output>
              <pre className="whitespace-pre-wrap font-sans text-fg">
                {result.text || "(no text found)"}
              </pre>
            </DemoSection>
          )}

          {result?.kind === "detect" && (
            <DemoSection title="Detections" output>
              {result.items.length === 0 ? (
                <p className="text-fg-subtle">(none)</p>
              ) : (
                <ul className="list-disc list-inside text-fg">
                  {result.items.map((d, i) => (
                    <li key={i}>
                      {d.label} — ({Math.round(d.x1)}, {Math.round(d.y1)})
                      → ({Math.round(d.x2)}, {Math.round(d.y2)})
                    </li>
                  ))}
                </ul>
              )}
            </DemoSection>
          )}
        </div>
      </Sheet>
    </>
  );
}
