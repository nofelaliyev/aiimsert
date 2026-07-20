import { NextRequest, NextResponse } from "next/server";

import { getClientIp } from "@/lib/get-client-ip";
import { QUOTES } from "@/lib/quotes";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface CertificateRequestBody {
  firstName?: string;
  lastName?: string;
}

function sanitizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ").slice(0, 60);
}

export async function POST(request: NextRequest) {
  let body: CertificateRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Sorğu formatı yanlışdır." },
      { status: 400 }
    );
  }

  const firstName = sanitizeName(body.firstName ?? "");
  const lastName = sanitizeName(body.lastName ?? "");

  if (!firstName || !lastName) {
    return NextResponse.json(
      { error: "Ad və soyad daxil edilməlidir." },
      { status: 400 }
    );
  }

  const ipAddress = await getClientIp();

  let supabase: ReturnType<typeof createSupabaseServerClient>;
  try {
    supabase = createSupabaseServerClient();
  } catch (configError) {
    console.error("Supabase client configuration error:", configError);
    return NextResponse.json(
      {
        error:
          "Server konfiqurasiya xətası: Supabase mühit dəyişənləri (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) təyin olunmayıb.",
      },
      { status: 500 }
    );
  }

  try {
    const { data: previousRows, error: fetchError } = await supabase
      .from("certificates")
      .select("assigned_quote")
      .eq("ip_address", ipAddress);

    if (fetchError) {
      console.error("Supabase fetch error:", fetchError);
      return NextResponse.json(
        { error: "Verilənlər bazasına qoşulmaq mümkün olmadı." },
        { status: 500 }
      );
    }

    const alreadyAssignedQuotes = new Set(
      (previousRows ?? []).map((row) => row.assigned_quote)
    );

    const availableQuotes = QUOTES.filter(
      (quote) => !alreadyAssignedQuotes.has(quote)
    );

    if (availableQuotes.length === 0) {
      return NextResponse.json(
        {
          error:
            "Bu IP ünvanı üçün bütün unikal sertifikatlar artıq əldə edilib. Növbəti dəfə yenisini əlavə edəcəyik!",
          exhausted: true,
        },
        { status: 409 }
      );
    }

    const assignedQuote =
      availableQuotes[Math.floor(Math.random() * availableQuotes.length)];

    const { data: inserted, error: insertError } = await supabase
      .from("certificates")
      .insert({
        ip_address: ipAddress,
        first_name: firstName,
        last_name: lastName,
        assigned_quote: assignedQuote,
      })
      .select("id, first_name, last_name, assigned_quote, created_at")
      .single();

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      return NextResponse.json(
        { error: "Sertifikat yaradılarkən xəta baş verdi." },
        { status: 500 }
      );
    }

    return NextResponse.json({ certificate: inserted }, { status: 201 });
  } catch (unexpectedError) {
    console.error("Unexpected certificate route error:", unexpectedError);
    return NextResponse.json(
      { error: "Gözlənilməz server xətası baş verdi." },
      { status: 500 }
    );
  }
}
