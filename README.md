# concreteworld.co.in

Website for Concrete World (Ayaan Hardware), Aminagad. Hosted on GitHub Pages.

## Structure
- `index.html`, `assets/`: the public website. Plain HTML, CSS and a little JavaScript; no build step.
- `partner/`: the staff rewards portal (Firebase login). `partner/app.js` and `partner/app.css` are **built files**.
- `_src/partner/`: source for the portal. After changing it, run `npm install && npm run build` and commit `partner/`.
- `firestore.rules`: database security rules. Paste into Firebase Console > Firestore > Rules, or run `firebase deploy --only firestore:rules`.

## Adding a staff login
1. Firebase Console > Authentication > Users > Add user (email + password).
2. Add the email to the list in `firestore.rules` and publish the rules.
