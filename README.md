# Medicine Platform

A healthcare workspace POC built with Next.js, React, TypeScript, and Tailwind CSS.

## Included

- Real mobile OTP authentication through Twilio Verify, with email sign-in as an alternative.
- Registration and authenticated account workspace.
- Home collection lab-test catalog and session-only booking flow.

## Local development

Requires Node.js 20 or later.

```bash
npm ci
npm run dev
```

### Real mobile OTP setup

Copy `.env.example` to `.env.local` and add the Twilio Account SID, Auth Token, and Verify Service SID. Keep these server-side values private and never commit `.env.local`.

Phone numbers must use international format, for example `+919876543210`. Twilio Verify sends and validates the OTP. The configured test number `+919876543210` continues to support the local test code `123456` when Twilio is not configured.

Visit `http://localhost:3000` to use the application.

## Validation

```bash
npm run lint
npm run build
```
