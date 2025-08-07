## Instant Passport Photo Maker (India)

Create compliant 51mm x 51mm Indian passport photo sheets and monetize on day 1 with Razorpay Checkout.

### Setup

1) Install dependencies

```
npm i
```

2) Create `.env.local` in the project root:

```
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
DOWNLOAD_TOKEN_SECRET=change-this-to-a-long-random-string
```

- Get test keys from your Razorpay Dashboard → Developers → API Keys
- Use live keys for production

3) Run the app

```
npm run dev
```

Open http://localhost:3000

### How it works

- Upload a portrait photo → server creates a 4x3 printable sheet via Sharp
- Click Pay → creates a Razorpay order on server
- Razorpay Checkout completes → server verifies signature → enables Download

### Deployment

- Recommended: Vercel
- Add environment variables on your hosting provider (same as in `.env.local`)

### Pricing

- Default: ₹49.99 (configure in `src/app/page.tsx` → `amountInPaise`)

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
