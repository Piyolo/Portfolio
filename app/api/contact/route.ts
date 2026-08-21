import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

// Delivers contact form submissions to your inbox via Resend
// (https://resend.com — free tier covers 3,000 emails/month, no domain
// verification needed if you use their default `onboarding@resend.dev`
// sender, which is what this does).
//
// Setup:
//   1. Create a free Resend account and grab an API key.
//   2. Add RESEND_API_KEY to your environment (.env.local locally, or your
//      host's Environment Variables settings in production).
//   3. Optionally change RECIPIENT_EMAIL below/via env var.
//
// Without RESEND_API_KEY set, submissions are just logged server-side
// instead of erroring, so the form still "works" during local dev.

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const RECIPIENT_EMAIL = process.env.CONTACT_RECIPIENT_EMAIL || "piolovenusmangilog@gmail.com";

export async function POST(req: NextRequest) {
  try {
    const { name, email, message, company } = await req.json();

    // Honeypot: a hidden field real visitors never fill in. Bots that
    // auto-fill every field trip it — silently accept without sending.
    if (company) {
      return NextResponse.json({ success: true });
    }

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields." },
        { status: 400 }
      );
    }

    if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "Invalid email address." },
        { status: 400 }
      );
    }

    if (typeof message !== "string" || message.length > 5000) {
      return NextResponse.json(
        { success: false, error: "Message is too long." },
        { status: 400 }
      );
    }

    if (resend) {
      await resend.emails.send({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: RECIPIENT_EMAIL,
        replyTo: email,
        subject: `New portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      });
    } else {
      console.log("RESEND_API_KEY not set — logging instead of sending:", { name, email, message });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { success: false, error: "Unexpected server error." },
      { status: 500 }
    );
  }
}
