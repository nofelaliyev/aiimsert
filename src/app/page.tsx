import { Award } from "lucide-react";

import { CertificateForm } from "@/components/certificate-form";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center bg-gradient-to-b from-secondary/40 via-background to-background">
      <main className="flex w-full max-w-5xl flex-1 flex-col items-center gap-10 px-6 py-16 sm:py-24">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Award className="size-7" />
          </span>
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-5xl">
            Sənə xas, təkrarolunmaz motivasiya sertifikatı
          </h1>
          <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
            Adını daxil et — sənin üçün seçilmiş unikal fəlsəfi sözlə
            sertifikat yaradaq. Hər IP ünvanı üçün eyni söz iki dəfə
            təkrarlanmır.
          </p>
        </div>

        <CertificateForm />
      </main>

      <footer className="w-full border-t py-6 text-center text-xs text-muted-foreground">
        Sertifikat Generator &mdash; süni intellekt ilə hazırlanan unikal
        motivasiya sözləri.
      </footer>
    </div>
  );
}
