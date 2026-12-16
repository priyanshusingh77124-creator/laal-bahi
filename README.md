# Laal Bahi

GST invoices and payment reminders for small shops. A portfolio demo by [HeadScratch](https://headscratch.vercel.app). The shop and its customers are made up.

**Live:** https://laal-bahi.vercel.app

- Makes a GST invoice and works out CGST and SGST, UTGST or IGST from the two states
- Shows what is owed and what is late, and writes a WhatsApp reminder in English or Hindi
- Prints or saves each invoice as a PDF, with a UPI QR code if the shop adds a UPI ID
- Adds up each month's GST and exports it for Excel
- Saves everything in the visitor's browser. Nothing is sent to a server.

Opening it with `?plain` hides the link to the portfolio, for freelance sites that don't allow contact links.

## Run it

```
npm install
npm run dev
```

`npm test` checks the tax, numbering, date and export logic. `npm run lint` and `npm run build` check the rest.

## Deploy

`npx vercel deploy --prod`. The Vercel project is not connected to GitHub, so pushes do not deploy by themselves.

## Change it

Wording, the sample shop, GST rates, units and states are all in `src/data/app.ts`. Calculations are in `src/lib/`.

## What it doesn't do

- Suggest the right GST rate or HSN code for a product
- E-invoicing (IRN), credit notes, part payments, discounts, composition-scheme bills or returns
- Share data between devices. A real version would add a login and a database.

Invoice fields follow [Rule 46 of the CGST Rules](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html). Have an accountant check the setup before using it for real sales.

## Built with

Next.js 16, TypeScript, Tailwind CSS 4, `qrcode` and the Anek Latin typeface.
