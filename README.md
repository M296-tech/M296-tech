# SIMkind

SIMkind is a dependency-free, installable web app that guides people through safe, device-side troubleshooting for physical SIM cards and eSIMs.

It does not access, reset, unlock, erase, or reprogram a SIM. Locked SIMs are directed to the mobile carrier; the app never asks for SIM PINs, PUKs, phone numbers, or account credentials. Answers are kept in page memory only and are not sent to a server.

## Use or install

After GitHub Pages is enabled for the repository, visit **https://m296-tech.github.io/M296-tech/**. Use **Install app** in a supported browser, or use your browser’s “Add to Home Screen” option. The app is available offline after its first successful load.

## Run locally

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment

The GitHub Actions workflow in `.github/workflows/deploy-pages.yml` publishes the static site to GitHub Pages on every push to `main` and on manual workflow dispatch. A repository owner must first set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**; the current session can push code but cannot change that repository setting. The first deployment may take a few minutes to become available.

The public launch is scheduled for **December 31, 2026**. `.github/workflows/scheduled-launch.yml` checks once daily and, on the launch date, creates the `v1.0.0` release and closes the "M296 SIMkind launch" milestone. The release job can also be started manually from the Actions tab.
