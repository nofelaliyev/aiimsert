"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CertificateCard } from "@/components/certificate-card";

interface CertificateResult {
  firstName: string;
  lastName: string;
  quote: string;
  issuedAt: string;
}

export function CertificateForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CertificateResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMessage("Zəhmət olmasa, ad və soyadınızı daxil edin.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName }),
      });

      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(
          payload.error ?? "Sertifikat yaradılarkən xəta baş verdi."
        );
        return;
      }

      const certificate = payload.certificate;
      setResult({
        firstName: certificate.first_name,
        lastName: certificate.last_name,
        quote: certificate.assigned_quote,
        issuedAt: certificate.created_at,
      });
    } catch {
      setErrorMessage(
        "Şəbəkə xətası baş verdi. Zəhmət olmasa, yenidən cəhd edin."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setResult(null);
    setFirstName("");
    setLastName("");
    setErrorMessage(null);
  }

  if (result) {
    return (
      <div className="flex w-full flex-col items-center gap-6">
        <CertificateCard
          firstName={result.firstName}
          lastName={result.lastName}
          quote={result.quote}
          issuedAt={result.issuedAt}
        />
        <Button variant="ghost" onClick={handleReset}>
          Başqa ad üçün yenidən yarat
        </Button>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">Məlumatlarını daxil et</CardTitle>
        <CardDescription>
          Ad və soyadını yaz, sənə xüsusi hazırlanmış, heç kimlə
          təkrarlanmayan motivasiya sertifikatını əldə et.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="firstName">Ad</Label>
            <Input
              id="firstName"
              name="firstName"
              placeholder="Məsələn: Nofəl"
              autoComplete="given-name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              maxLength={60}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="lastName">Soyad</Label>
            <Input
              id="lastName"
              name="lastName"
              placeholder="Məsələn: Əliyev"
              autoComplete="family-name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              maxLength={60}
              required
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {errorMessage}
            </p>
          )}

          <Button type="submit" disabled={isSubmitting} size="lg" className="mt-2">
            {isSubmitting ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Sparkles />
            )}
            Sertifikatımı yarat
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
