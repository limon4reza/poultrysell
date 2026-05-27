# Poultry Selling Manager

Modern React and Tailwind CSS web app for live poultry selling by 10-pcs weight batches, final partial batches, and rejected poultry deductions.

## Features

- Installable phone app experience with PWA manifest and service worker.
- Language switch for easy Bangla and English.
- Sticky real-time dashboard for sold pcs, total weight, average weight, remaining chickens, sell amount, and price per kg.
- 10-pcs batch entry with auto-clear after save.
- Below-10-pcs entry for final batches.
- Rejected poultry weight and pcs deduction after all batches are entered.
- Duplicate and overlap protection:
  - Add button locks for 3 seconds after submit.
  - Same weight can be saved.
  - Same weight as the previous batch shows a warning popup so the worker can verify the scale.
- Remove last batch with running total recalculation.
- Offline persistence with local storage and a production service worker.
- Dark mode, mobile-first touch UI, success sound, success animation, and error alerts.
- PDF-ready daily report export through the browser print dialog.
- Mock demo sale data and an ESP32 smart scale mode placeholder.

## Commands

```bash
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd run apk:debug
```

Use `npm.cmd` on Windows PowerShell if the `npm.ps1` script is blocked by execution policy.

## Phone Offline Mode

Build and host the app on HTTPS before installing it on a phone:

```bash
npm.cmd run build
npm.cmd run preview
```

For future online upgrade, keep the selling workflow local-first and add Firebase sync around the saved session and batch data.

## Android APK

Run this command to rebuild the installable debug APK:

```bash
npm.cmd run apk:debug
```

The APK is copied to `PoultrySell-debug.apk` in the project folder.
