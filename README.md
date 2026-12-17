# SIMkind

SIMkind is a dependency-free, installable web app that guides people through safe, device-side troubleshooting for physical SIM cards and eSIMs.

It does not access, reset, unlock, erase, or reprogram a SIM. Locked SIMs are directed to the mobile carrier; the app never asks for SIM PINs, PUKs, phone numbers, or account credentials. Answers are kept in page memory only and are not sent to a server.

## Use or install

Visit the published app at **https://m296-tech.github.io/M296-tech/**. Use **Install app** in a supported browser, or use your browser’s “Add to Home Screen” option. The app is available offline after its first successful load.

## Run locally

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment

The GitHub Actions workflow in `.github/workflows/deploy-pages.yml` publishes the static site to GitHub Pages on every push to `main` and on manual workflow dispatch. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The first deployment may take a few minutes to become available.
