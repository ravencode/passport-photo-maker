"use client";

import { useEffect, useRef, useState } from "react";

type Stage = "idle" | "processing" | "preview";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [didDownloadThisSheet, setDidDownloadThisSheet] = useState<boolean>(false);

  // Payment removed — app is fully free

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setSheetUrl(null);
    setError(null);
  }

  async function processImage() {
    if (!file) return;
    setStage("processing");
    setError(null);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("/api/process", { method: "POST", body: form });
      if (!res.ok) throw new Error("Failed to process");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setSheetUrl(url);
      setDidDownloadThisSheet(false);
      setStage("preview");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Processing failed";
      setError(message);
      setStage("idle");
    }
  }

  // Payment-related logic removed

  function triggerDownloadCurrent() {
    if (!sheetUrl) return;
    const a = document.createElement("a");
    a.href = sheetUrl;
    a.download = "passport-photos.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function onDownloadClick() {
    if (!sheetUrl) return;
    triggerDownloadCurrent();
    if (!didDownloadThisSheet) setDidDownloadThisSheet(true);
  }

  useEffect(() => {
    return () => {
      if (sheetUrl) URL.revokeObjectURL(sheetUrl);
    };
  }, [sheetUrl]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white/70 dark:bg-black/20 rounded-xl border border-black/10 dark:border-white/10 p-6 space-y-6">
        <h1 className="text-2xl font-semibold">Instant Passport Photo Maker (India)</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Upload a portrait with a plain background. We generate a 4x3 sheet of 51mm x 51mm compliant photos. Download the high‑resolution PNG suitable for printing — free.
        </p>

        <div className="space-y-3">
          <input type="file" accept="image/*" onChange={onFileChange} />
          <button
            onClick={processImage}
            disabled={!file || stage === "processing"}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          >
            {stage === "processing" ? "Processing…" : "Generate preview"}
          </button>
        </div>

        {error && <div className="text-red-600 text-sm">{error}</div>}

        {sheetUrl && (
          <div className="space-y-3">
            <img ref={imgRef} src={sheetUrl} alt="Preview" className="w-full rounded border" />
            <div className="flex items-center gap-3">
              <button
                onClick={onDownloadClick}
                disabled={stage !== "preview"}
                className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50"
              >
                Download PNG
              </button>
              {didDownloadThisSheet && (
                <span className="text-xs text-gray-600">Downloaded</span>
              )}
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500">
          Complies with 51mm x 51mm dimension. Ensure proper lighting and neutral expression for acceptance.
        </div>
      </div>
    </div>
  );
}
