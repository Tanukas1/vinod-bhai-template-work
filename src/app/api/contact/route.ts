import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface ContactPayload {
  sourceForm?: 'home' | 'contact';
  name?: string;
  bride_name?: string;
  groom_name?: string;
  phone?: string;
  email?: string;
  wedding_date?: string;
  city?: string;
  service?: string;
  budget?: string;
  source?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitize(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(req: NextRequest) {
  let body: ContactPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const sourceForm = body.sourceForm === 'contact' ? 'contact' : 'home';
  const name = sanitize(body.name);
  const brideName = sanitize(body.bride_name);
  const groomName = sanitize(body.groom_name);
  const phone = sanitize(body.phone);
  const email = sanitize(body.email);
  const weddingDate = sanitize(body.wedding_date);
  const city = sanitize(body.city);
  const service = sanitize(body.service);
  const budget = sanitize(body.budget);
  const source = sanitize(body.source);
  const message = sanitize(body.message);

  if (sourceForm === 'contact') {
    if (!brideName || !groomName || !phone || !email || !weddingDate || !city || !service) {
      return NextResponse.json(
        { error: 'Please complete all required wedding enquiry fields.' },
        { status: 422 }
      );
    }
  } else {
    if (!name || !phone || !email) {
      return NextResponse.json(
        { error: 'Please provide your name, phone, and email.' },
        { status: 422 }
      );
    }
  }

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 422 });
  }

  const displayCouple =
    sourceForm === 'contact' ? `${brideName} & ${groomName}` : name;

  const mailHost = process.env.MAIL_HOST;
  const mailPort = Number(process.env.MAIL_PORT || 587);
  const mailUser = process.env.MAIL_USERNAME;
  const mailPass = process.env.MAIL_PASSWORD;
  const mailFrom = process.env.MAIL_FROM_ADDRESS || 'hello@viweds.com';
  const mailTo = process.env.MAIL_TO_ADDRESS || mailFrom;

  let emailDispatched = false;

  if (mailHost && mailUser && mailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: mailHost,
        port: mailPort,
        secure: mailPort === 465,
        auth: {
          user: mailUser,
          pass: mailPass,
        },
        connectionTimeout: 4000,
        greetingTimeout: 4000,
        socketTimeout: 5000,
      });

      await transporter.sendMail({
        from: `"VIWeds Studio" <${mailFrom}>`,
        to: mailTo,
        replyTo: email,
        subject: `New Wedding Enquiry — ${displayCouple}`,
        text: [
          `Source: ${sourceForm === 'contact' ? 'Contact Page' : 'Home Page'}`,
          `Couple / Name: ${displayCouple}`,
          `Phone / WhatsApp: ${phone}`,
          `Email: ${email}`,
          `Wedding Date: ${weddingDate || 'Not specified'}`,
          city ? `City: ${city}` : null,
          `Service: ${service || 'Not specified'}`,
          budget ? `Budget: ${budget}` : null,
          source ? `Referral Source: ${source}` : null,
          `Message: ${message || 'None'}`,
        ]
          .filter(Boolean)
          .join('\n'),
      });

      emailDispatched = true;
    } catch (err) {
      console.error('[api/contact] Email delivery failed:', err instanceof Error ? err.message : err);
    }
  }

  return NextResponse.json(
    {
      ok: true,
      message: 'Enquiry received successfully. We will respond within 24 hours.',
      emailDispatched,
    },
    { status: 200 }
  );
}
