import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";

/**
 * Front-door test for the menopause companion (public/companion/index.html).
 *
 * Three kinds of request, all from the landing page:
 *  - view:    one per browser session, so conversion = signups / views.
 *  - signup:  an email for the waitlist.
 *  - answers: two optional follow-up questions (features wanted, price band).
 *
 * Deliberately stores no IP address, user agent or health information. The
 * follow-up questions ask about features and price, not symptoms, so nothing
 * here is consumer health data. Both tables have row-level security on and no
 * policies: only the service role, which never leaves the server, can read
 * them. See supabase/companion-waitlist.sql.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HELP = new Set(["checkins", "patterns", "weekly", "doctor", "recipes"]);
const PRICE = new Set(["free", "5", "10", "15", "more"]);

/** Attribution fields arrive from the URL, so they are short free text: trim and cap them. */
function tag(value: unknown, max = 80): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim().slice(0, max);
  return v.length ? v : null;
}

function attribution(body: Record<string, unknown>) {
  return {
    visit: typeof body.visit === "string" && UUID.test(body.visit) ? body.visit : null,
    utm_source: tag(body.source),
    utm_medium: tag(body.medium),
    utm_campaign: tag(body.campaign),
    variant: tag(body.variant, 20),
    referrer: tag(body.referrer, 120),
  };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const type = body.type;
  const sb = getAdminClient();
  const attr = attribution(body);

  if (type === "view") {
    if (!sb) {
      console.log("[companion] view", JSON.stringify(attr));
      return NextResponse.json({ ok: true, stored: false });
    }
    const { error } = await sb.from("companion_events").insert({ event: "view", ...attr });
    if (error) console.error("[companion] view insert failed", error.message);
    // A lost view must never break the page.
    return NextResponse.json({ ok: true });
  }

  if (type === "signup") {
    // Bots fill in every field; people never see this one.
    if (typeof body.company === "string" && body.company.length > 0) {
      return NextResponse.json({ ok: true, ref: randomUUID() });
    }
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!EMAIL.test(email) || email.length > 254) {
      return NextResponse.json({ ok: false, error: "invalid email" }, { status: 400 });
    }
    // A fresh reference for this sign-up's optional answers. It never reveals
    // whether the email was already on the list.
    const ref = randomUUID();
    const place = tag(body.place, 20);

    if (!sb) {
      console.log("[companion] signup", JSON.stringify({ place, ...attr }));
      return NextResponse.json({ ok: true, ref, stored: false });
    }

    const { error } = await sb
      .from("companion_waitlist")
      .upsert({ email, ref, place, ...attr }, { onConflict: "email", ignoreDuplicates: true });
    if (error) {
      // Unlike a view, a lost sign-up matters: tell the page so the person can retry.
      console.error("[companion] signup insert failed", error.message);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
    await sb.from("companion_events").insert({ event: "signup", ...attr });
    return NextResponse.json({ ok: true, ref });
  }

  if (type === "answers") {
    const ref = typeof body.ref === "string" && UUID.test(body.ref) ? body.ref : null;
    const help = Array.isArray(body.help)
      ? [...new Set(body.help.filter((h): h is string => typeof h === "string" && HELP.has(h)))]
      : [];
    const price = typeof body.price === "string" && PRICE.has(body.price) ? body.price : null;
    if (!help.length && !price) {
      return NextResponse.json({ ok: false, error: "no answers" }, { status: 400 });
    }

    if (!sb) {
      console.log("[companion] answers", JSON.stringify({ help, price }));
      return NextResponse.json({ ok: true, stored: false });
    }
    const { error } = await sb.from("companion_answers").insert({ ref, help, price, variant: attr.variant });
    if (error) {
      console.error("[companion] answers insert failed", error.message);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: "unknown type" }, { status: 400 });
}
