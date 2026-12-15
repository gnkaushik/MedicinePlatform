# Medicine Platform

A healthcare workspace POC built with Next.js, React, TypeScript, and Tailwind CSS.

## Included

- Real India mobile OTP authentication through MSG91, with email sign-in as an alternative.
- Registration and authenticated account workspace.
- Home collection lab-test catalog and session-only booking flow.

## Local development

Requires Node.js 20 or later.

```bash
npm ci
npm run dev
```

### Real India mobile OTP setup

1. Create an MSG91 account and complete its business/KYC onboarding.
2. In the MSG91 dashboard, create an OTP template containing the required `##OTP##` variable and complete any required Indian DLT registration and template approval. MSG91's SMS delivery depends on the account, sender/template approvals, and applicable telecom registration being ready.
3. Create an MSG91 Authkey, then copy `.env.example` to `.env.local` and set `MSG91_AUTH_KEY` and `MSG91_OTP_TEMPLATE_ID` to the values from MSG91. Keep the key server-side and never commit `.env.local`.
4. Restart the local server after changing `.env.local`.

The app accepts Indian 10-digit mobile numbers and adds `+91` before sending. MSG91 generates and stores a six-digit OTP for five minutes; verification is performed server-to-server. OTP sending remains unavailable until valid MSG91 credentials, an approved template, and account delivery setup are in place.

Visit `http://localhost:3000` to use the application.

## Validation

```bash
npm run lint
npm run build
```
