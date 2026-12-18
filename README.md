# Medicine Platform

A healthcare workspace POC built with Next.js, React, TypeScript, and Tailwind CSS.

## Included

- Real India mobile OTP authentication through Fast2SMS, with email sign-in as an alternative.
- Registration and authenticated account workspace.
- Home collection lab-test catalog and session-only booking flow.

## Local development

Requires Node.js 20 or later.

```bash
npm ci
npm run dev
```

### Real India mobile OTP setup with Fast2SMS

1. Create a Fast2SMS account and finish its account and website verification requirements for OTP API use.
2. In the Fast2SMS dashboard, enable API access, create a Smart OTP template (OTP ID), and complete any required DLT entity, sender ID, and OTP template approvals for SMS delivery.
3. Create or copy your API key from the Fast2SMS panel. Copy `.env.example` to `.env.local` and set `FAST2SMS_API_KEY` and `FAST2SMS_OTP_ID`. Keep the key server-side and never commit `.env.local`.
4. Ensure the Fast2SMS wallet has enough credit, then restart the local server after changing `.env.local`.

The app accepts Indian 10-digit mobile numbers and sends the 10-digit national number to Fast2SMS. Fast2SMS generates and stores a six-digit OTP for five minutes; verification is performed server-to-server. OTP sending remains unavailable until valid Fast2SMS credentials, an OTP ID, required approvals, and wallet credit are in place. The demo number `9876543210` continues to accept `123456` without sending an SMS.

Visit `http://localhost:3000` to use the application.

## Validation

```bash
npm run lint
npm run build
```
