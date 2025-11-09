
VMS Option B — Manual bank transfer booking (static site)
Files:
- index.html (booking page)
- script.js (logic + PDF generation)
- style.css (styling)
- admin.html (info)
Usage:
1. Deploy the folder to any static host (Vercel, Netlify, GitHub Pages).
2. After deployment, the site URL will be your booking page for QR generation.
3. Users scan the QR → pick category → transfer money manually to the SBI account shown → check 'I have transferred' → click 'I've Paid' → ticket PDF downloads.
Admin:
- Password: VMS2026
- To update remaining counts use Admin button in index.html.
Security note:
- This is client-side only. For production, verify payments server-side before issuing tickets.
