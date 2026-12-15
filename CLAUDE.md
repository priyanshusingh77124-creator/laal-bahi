@AGENTS.md

# Laal Bahi (GST invoices and payment reminders)

## Goal
A freelance portfolio demo for small shops: make a GST invoice on a phone, see who hasn't paid, remind them on WhatsApp, hand the month's figures to an accountant. The app, the shop (Mithu & Daughters) and its customers are fictional.

## Stack
- Next.js 16 (App Router, TypeScript, Turbopack), Tailwind CSS v4 (tokens in `@theme` in `src/app/globals.css`)
- `qrcode` for UPI codes, loaded only when an invoice has a UPI ID. No other libraries.
- No server, login or database: the book is saved in the visitor's browser (`src/lib/store.ts`, key `laal-bahi`).
- Read `node_modules/next/dist/docs/` before using a Next API.

## Pages
`/` list and reminders, `/new`, `/edit?id=`, `/invoice?id=` (also the printed page), `/month` GST figures and CSV, `/shop` details and reset.

## Design direction: "the red cloth ledger"
A bahi (red cloth account book with white stitching) holding a bill book: white sheet, pink and yellow copies, perforated stubs, a rubber stamp.

| Token | Hex | Use |
|---|---|---|
| `cloth` | `#A11A2F` | Header, main buttons, links, late stubs |
| `cloth-dark` | `#7A1022` | Hover, footer |
| `copy` | `#F8E4E7` | Page background |
| `sheet` | `#FFFFFF` | Bills and forms |
| `slip` | `#F9E59A` | Stubs still waiting to be paid |
| `paid` / `paid-tint` | `#17653F` / `#CDE8D8` | Paid stamp and stubs |
| `ink` / `faded` | `#2A1015` / `#6B4A50` | Text / secondary text |
| `edge` / `rule` | `#9A6A73` / `#E3C3C8` | Borders of controls / thin lines |

- **Type:** Anek Latin for everything, using its width axis: wide for names and totals, narrow on stubs. Self-hosted subset in `src/fonts` (Latin, ₹, weights 400–800, widths 82–112%); a character outside it falls back to the system font.
- **Signature:** the bill book, plus the stamp that presses down when an invoice is marked paid (the only animation).
- Colour never carries meaning alone: every stub has its status in words.

## Rules
- **All wording, sample data, rates, units and states live in `src/data/app.ts`.**
- **Money is whole paise and quantities are thousandths.** Never use decimals for either. Tax is rounded per item, then the total to a whole rupee with a "Round off" line.
- Tax logic lives in `src/lib/gst.ts` and `src/lib/invoices.ts`. Run `npm test` after any change to `src/lib`.
- Invoices follow Rule 46 of the CGST Rules. Invoices are cancelled, never deleted, so numbers have no gaps.
- Each invoice keeps its own copy of the seller's details, so changing the shop doesn't rewrite old invoices.
- **Never put a phone number or UPI ID in the sample data:** it could belong to a real person who would get the messages or the money.
- Cache Components keeps pages alive after you leave them. Forms and windows must reset themselves (see `useFreshForm` and the `useLayoutEffect` cleanups).
- Mobile-first, Lighthouse 90+ on mobile, WCAG AA, one h1 per page. Screenshots at 375, 768 and 1440 px after UI changes, plus a PDF check if the invoice changed.
- Push after each commit (branch `main`). Never commit `.env*` files or secrets.
