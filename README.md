# MINAR Mosque Management

MINAR is a local React and Vite application for mosque administration. Its workspace structure follows Theertha’s superadmin registry, institution modules, and counter workflow. The MINAR module-screen reference supplies the mosque-specific registers and dashboard terminology.

## Run locally

```sh
npm ci
npm run dev
```

Open the address displayed by Vite to see the public landing page. Select **Sign in** to open the shared login at `/login`. Sign in with username `superadmin` and password `minar@2026` to open the workspace at `/app`. The initial Masjid An-Noor workspace contains sample records. Use **Mosque registry → Register mosque** to start a separate workspace with empty registers and default counter shortcuts.

Run `npm run build` to generate `dist/` and `npm run preview` to serve that build locally. Keep using the same browser profile and address, including the port, to access the same records.

## Workflows

- Use **Counter** to issue and print receipts, maintain quick items, or export the receipt ledger.
- Use **Accounts**, **Billing**, and **Donations & Charity** for cash book entries, invoices, contributions, and disbursements. Paid invoices, direct donations, counter receipts, and distributions are included in financial totals automatically. Record them once in their respective registers.
- Use **Mosque** for the profile, prayer schedule and committee. Use **Congregants**, **Membership**, **Khidmah**, **Events & Visitors**, and **Staff & Volunteers** for community operations.
- Use **Waqf Assets**, **Madrasa**, **Musafir Khana**, **Store & Inventory**, and **Fixed Deposits** for the remaining operational registers.
- Use **Reports** to filter financial totals by month and export registers. **Activity Log** records local record changes.
- Use **Mosque Website** to preview selected information, announcements, events, and media links within the local workspace.

Records and sign-in state use browser local storage. The hardcoded login is for local demonstration. Cloud sync, payment processing, public hosting, and multi-user authentication require separate integrations.
