"use client";

import { useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface CertificateCardProps {
  firstName: string;
  lastName: string;
  quote: string;
  issuedAt: string;
}

// Formatted manually (not via Intl.DateTimeFormat) because Node's bundled
// ICU data doesn't reliably include Azerbaijani month names at runtime.
const AZ_MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "İyun",
  "İyul",
  "Avqust",
  "Sentyabr",
  "Oktyabr",
  "Noyabr",
  "Dekabr",
];

function formatAzDate(isoDate: string): string {
  const date = new Date(isoDate);
  return `${date.getDate()} ${AZ_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function CertificateCard({
  firstName,
  lastName,
  quote,
  issuedAt,
}: CertificateCardProps) {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const fullName = `${firstName} ${lastName}`;
  const formattedDate = formatAzDate(issuedAt);

  async function handleDownload() {
    if (!certificateRef.current) return;
    setIsDownloading(true);
    try {
      const { default: html2canvas } = await import("html2canvas-pro");
      const canvas = await html2canvas(certificateRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const dataUrl = canvas.toDataURL("image/png", 1.0);
      const link = document.createElement("a");
      const safeName = fullName.trim().replace(/\s+/g, "-").toLowerCase();
      link.href = dataUrl;
      link.download = `sertifikat-${safeName || "menim"}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        ref={certificateRef}
        className="relative w-full max-w-2xl overflow-hidden rounded-lg border-8 border-double border-gold bg-white p-10 text-center shadow-xl sm:p-14"
      >
        <div className="pointer-events-none absolute inset-3 rounded border border-gold/60" />

        <p className="relative font-serif text-xs tracking-[0.35em] text-gold-foreground/70 uppercase sm:text-sm">
          Unikal Motivasiya Sertifikatı
        </p>

        <div className="relative mx-auto mt-4 h-px w-24 bg-gold" />

        <p className="relative mt-8 text-sm text-neutral-500 sm:text-base">
          Bu sertifikat təsdiq edir ki
        </p>

        <h2 className="relative mt-3 font-serif text-3xl font-bold text-neutral-900 break-words sm:text-4xl">
          {fullName}
        </h2>

        <p className="relative mx-auto mt-8 max-w-lg font-serif text-lg leading-relaxed text-neutral-700 italic sm:text-xl">
          &ldquo;{quote}&rdquo;
        </p>

        <div className="relative mx-auto mt-10 h-px w-24 bg-gold" />

        <div className="relative mt-6 flex items-center justify-between text-xs text-neutral-500 sm:text-sm">
          <span>Tarix: {formattedDate}</span>
          <span className="font-serif italic">Sertifikat Generator</span>
        </div>
      </div>

      <Button
        onClick={handleDownload}
        disabled={isDownloading}
        size="lg"
        className="w-full max-w-2xl"
      >
        {isDownloading ? (
          <Loader2 className="animate-spin" />
        ) : (
          <Download />
        )}
        Sertifikatı yüklə
      </Button>
    </div>
  );
}
