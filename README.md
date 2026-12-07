# MINAR Mosque Management

MINAR is a local React and Vite application for mosque administration. Its workspace structure follows Theertha’s superadmin registry, institution modules, and counter workflow. The MINAR module-screen reference supplies the mosque-specific registers and dashboard terminology.

## Run locally

```sh
npm ci
npm run dev
```

Open `/superadmin` with username `superadmin` and password `minar@2026`. Select **Register mosque** to create a workspace and issue its login ID. Previously saved mosques, including the sample Masjid An-Noor, keep their data and require **Issue login ID** before they can sign in. Superadmin can pause and re-enable access in the registry.

At `/login`, enter the issued mosque login ID to open that mosque’s workspace at `/app`.

Run `npm run build` to generate `dist/` and `npm run preview` to serve that build locally. Keep using the same browser profile and address, including the port, to access the same records.

## Workflows

- Use **Counter** to issue and print receipts, maintain quick items, or export the receipt ledger.
- Use **Accounts**, **Billing**, and **Donations & Charity** for cash book entries, invoices, contributions, and disbursements. Paid invoices, direct donations, counter receipts, and distributions are included in financial totals automatically. Record them once in their respective registers.
- Use **Mosque** for the profile, prayer schedule and committee. Use **Congregants**, **Membership**, **Khidmah**, **Events & Visitors**, and **Staff & Volunteers** for community operations.
- Use **Waqf Assets**, **Madrasa**, **Musafir Khana**, **Store & Inventory**, and **Fixed Deposits** for the remaining operational registers.
- Use **Reports** to filter financial totals by month and export registers. **Activity Log** records local record changes.
- Use **Mosque Website** to preview selected information, announcements, events, and media links within the local workspace.

Mosque records and issued login IDs use browser local storage. Sign-in state uses tab session storage. Register and sign in using the same browser profile and site address. This is a local demonstration of role separation, with no server-side authentication or cross-device synchronization.
