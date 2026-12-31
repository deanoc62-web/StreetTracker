# StreetTracker — starter project

This is the first prototype: GPS recording for walks and runs, a route map, local activity history, and GPX export.

## Important iPhone limitation
This browser prototype records while the page is open and active. iOS may pause GPS updates when the phone locks or the browser is backgrounded. Do not rely on it for a full walk with the screen locked. A later native iPhone build will be needed for dependable background tracking.

## Run it
GPS requires HTTPS (or localhost). Do not open `index.html` directly from Files and expect GPS to work.

Beginner-friendly deployment option:
1. Create a GitHub account.
2. Create a new public repository named `streettracker`.
3. Upload all files in this folder to the repository's main branch.
4. In the repository, open Settings → Pages.
5. Under Build and deployment, choose Deploy from a branch, branch `main`, folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. Open the provided HTTPS address in Safari on your iPhone.
7. In Safari, tap Share → Add to Home Screen.
8. Open StreetTracker from the Home Screen and allow location access when asked.

## Current prototype data
Activities are stored in the browser's local storage on this device. Clearing Safari website data can erase them. GPX export currently exports the most recent activity.

## Next development stages
1. Improve GPS recording, pause/resume, and data export/import.
2. Add suburb boundaries and OpenStreetMap street data.
3. Match recorded GPS tracks to street segments and calculate street completion.
4. Add suburb-by-suburb and whole-area statistics.
5. Move to a native iPhone app for reliable background GPS and stronger data backup.
