# Dr. Sasi's Multispeciality Dental Clinic

Next.js website demo built by [CLYKUR](https://clykur.com/) for **Dr. Sasi's Multispeciality Dental Clinic**, Venkatagiri, Andhra Pradesh.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Adding Real Google Business Photos

Google's share link (`https://share.google/9MG4L6EXst5Le9qFn`) serves a browser-only JS page, so photos could not be downloaded automatically without Chrome remote debugging enabled.

To drop in the real clinic photos:

1. Download the photos from https://share.google/9MG4L6EXst5Le9qFn into `public/images/` (for example `exterior.jpg`, `reception.jpg`, `chair.jpg`, `clinic-view.jpg`, and `doctor.jpg`).
2. Set each photo's `src` field in [`src/config/clinic.ts`](src/config/clinic.ts) inside `CLINIC_PHOTOS` and `CLINIC.doctor.profilePhotoSrc` (for example `src: "/images/exterior.jpg"`).
3. Update clinic timings, State Dental Council registration number, and practice years in the same file.

## Commands

- `npm run dev` starts the local dev server
- `npm run build` creates the production build
- `npm run lint` runs ESLint
- `npm test` runs WhatsApp and appointment validation checks
