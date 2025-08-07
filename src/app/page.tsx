"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Stage = "idle" | "processing" | "preview" | "paying" | "paid";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const amountInPaise = 4999; // ₹49.99 launch price

  const canDownload = useMemo(() => stage === "paid" && !!sheetUrl, [stage, sheetUrl]);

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
      setStage("preview");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Processing failed";
      setError(message);
      setStage("idle");
    }
  }

  async function createOrder() {
    setStage("paying");
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountInPaise }),
      });
      if (!res.ok) throw new Error("Order creation failed");
      const data = await res.json();
      return data.orderId as string;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Payment failed";
      setError(message);
      setStage("preview");
      return null;
    }
  }

  type RazorpayHandlerResponse = {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  };

  type RazorpayOptions = {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    order_id: string;
    handler: (response: RazorpayHandlerResponse) => void;
    modal?: { ondismiss?: () => void };
    theme?: { color?: string };
    prefill?: Record<string, string>;
    notes?: Record<string, string>;
  };

  function loadRazorpay(): Promise<void> {
    return new Promise((resolve, reject) => {
      const existing = document.getElementById("razorpay-sdk");
      if (existing) return resolve();
      const script = document.createElement("script");
      script.id = "razorpay-sdk";
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Razorpay"));
      document.body.appendChild(script);
    });
  }

  async function pay() {
    const createdOrderId = await createOrder();
    if (!createdOrderId) return;
    await loadRazorpay();

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    if (!keyId) {
      setError("Missing Razorpay key. Set NEXT_PUBLIC_RAZORPAY_KEY_ID.");
      setStage("preview");
      return;
    }

    const options: RazorpayOptions = {
      key: keyId,
      amount: amountInPaise,
      currency: "INR",
      name: "Passport Photo Maker",
      description: "High-res printable sheet",
      order_id: createdOrderId,
      handler: async function (response: RazorpayHandlerResponse) {
        const verifyRes = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(response),
        });
        const verify = await verifyRes.json();
        if (verify.valid) {
          setStage("paid");
        } else {
          setError("Payment verification failed");
          setStage("preview");
        }
      },
      modal: { ondismiss: () => setStage("preview") },
      theme: { color: "#0ea5e9" },
      prefill: {},
      notes: {},
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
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
          Upload a portrait with a plain background. We generate a 4x3 sheet of 51mm x 51mm compliant photos. Pay ₹49.99 to download the high‑resolution PNG suitable for printing.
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
                onClick={pay}
                disabled={stage !== "preview"}
                className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50"
              >
                Pay ₹49.99 to Download
              </button>
              {canDownload && (
                <a
                  href={sheetUrl}
                  download="passport-photos.png"
                  className="px-4 py-2 bg-gray-800 text-white rounded"
                >
                  Download PNG
                </a>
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
