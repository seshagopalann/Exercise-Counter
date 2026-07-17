# LiftLog Offline

LiftLog is a private, offline-first exercise logger designed for iPhone. It is a static Progressive Web App built with plain HTML, CSS, and JavaScript. There is no backend, account, analytics service, or framework.

## Features

- Installs to the iPhone Home Screen and works after connectivity is lost
- Saves every change locally in IndexedDB
- Imports exact-date workout plans from CSV
- Edits, reschedules, or deletes individual open workout days
- Deletes individual exercises or clears an entire open plan with confirmation
- Records reps, weight, and optional RPE for each set
- Loads previous working weights for an exercise to make progressive overload easier without copying completed reps
- Excludes exercises that are not explicitly marked done
- Permanently locks a day after final confirmation
- Provides immutable history, editable per-exercise goals, and progress statistics
- Exports finished training logs as LLM-friendly Markdown
- Creates and restores complete JSON backups

## Run locally

Service workers require HTTP rather than opening `index.html` directly.

```powershell
npm run dev
```

Open `http://localhost:4173`. The first `npx serve` run may ask to download the small static server. No dependency is required in the deployed app.

Run the dependency-free automated tests and syntax checks:

```powershell
npm test
npm run check
```

## CSV plan format

Download the template from the Plan screen or create a CSV with these columns:

```csv
date,workout,exercise,order,target_sets,target_reps,target_weight,notes
2026-08-03,Push Day,Barbell Bench Press,1,3,8,60,Controlled tempo
2026-08-03,Push Day,Incline Dumbbell Press,2,3,8-12,20,
```

Required columns are `date`, `exercise`, `target_sets`, and `target_reps`. Dates use `YYYY-MM-DD`. Reps may be a number, a range such as `8-12`, or `AMRAP`.

## Deploy with GitHub Pages

1. Create an empty GitHub repository and push this repository to it.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch containing the app (normally `main`) and the `/ (root)` folder, then save.
5. Wait for GitHub to display the HTTPS site URL. Open it once while the phone is online so every application file is cached.

No build command, environment variable, secret, database, or server is required. Any static HTTPS host can deploy the same directory.

### Suggested push commands

After creating the empty GitHub repository:

```powershell
git branch -M main
git remote add origin https://github.com/YOUR-USER/YOUR-REPOSITORY.git
git push -u origin main
```

## Install and test on iPhone Chrome

1. Update iOS and Chrome, connect to the internet, and open the GitHub Pages HTTPS URL in Chrome.
2. Wait for the page to load completely. Confirm the top status says **Online · changes save locally**.
3. Use Chrome's Share menu and choose **Add to Home Screen**. If Chrome does not expose that action on the installed iOS version, open the same URL in Safari only for installation; the installed Home Screen app is the same standards-based PWA.
4. Launch **LiftLog** from its Home Screen icon.
5. On the Plan tab, download the sample CSV, edit it if desired, then import it and review the preview.
6. Open a workout, enter sets, mark selected exercises done, and finish the day. Confirm the day appears under History and can no longer be edited.
7. Turn on Airplane Mode, fully close LiftLog, and reopen it from the Home Screen. Confirm the amber banner says **Offline · changes are saved on this iPhone**.
8. While still offline, create or open another workout and enter data. Fully close and reopen the app again to confirm the entries remain.
9. Reconnect, confirm the banner changes to Online, and verify no data changes or disappears.
10. Export a Markdown log and a JSON backup. Store the backup outside the phone when the data matters.

## Important storage behavior

Workout data stays only on the iPhone and is not synchronized. Clearing browser/site data, removing web-app data, or losing the phone can remove it. Make periodic JSON backups from Settings. A successful initial online load is required before the app can open offline.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release details.
