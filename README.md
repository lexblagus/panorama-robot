# Mr Robot for Global Megacity Panorama (ChatGPT automation)

**Mr Robot** is a small TypeScript tool that drives a browser against **ChatGPT** to run the image-generation leg of the [Global Megacity Panorama Framework](https://github.com/lexblagus/panorama-framework/blob/main/README.md). It complements that repo: specs and prompts live in **repo-framework**; this repo automates the browser session, uploads, and saving of generated tiles.

Before you run it, copy [`config.sample.json`](config.sample.json) to `config.json` and edit the values for your account and machine. `config.json` is intentionally ignored and must stay local.

If you are new to the visual system, read the framework overview first:

- [Global Megacity Panorama Framework — README](https://github.com/lexblagus/panorama-framework/blob/main/README.md)

---

## What this repo does

1. Launches a **real** browser (via [`puppeteer-real-browser`](https://www.npmjs.com/package/puppeteer-real-browser)) using the Chromium path from your local `config.json`.
2. Opens ChatGPT (`config.service.url`), dismisses the cookie banner if present, and performs **email login** (`config.service.loginEmail`). **MFA is manual**: the script waits until the signed-in profile control appears.
3. Builds a **job list** from your local `config.json` (copy it from [`config.sample.json`](config.sample.json)) and markdown under the framework tree (see [Configuration](#configuration)).
4. For **each active job** ([`src/jobs.ts`](src/jobs.ts)), in order:
   - Optional **`onBeforeJob`** (for example **bridge images** built with [Sharp](https://sharp.pixelplumbing.com/) in [`src/generate-bridge.ts`](src/generate-bridge.ts)).
   - **New chat** — starts a fresh thread so prompts do not collide ([`src/index.ts`](src/index.ts)).
   - Optional **model** selection from the UI.
   - If the job requests images: enable **Create image** from the composer menu.
   - **Upload** reference files when `uploads` is set (file chooser + wait for upload to finish).
   - Types the **prompt** into the composer (block format is read from framework markdown).
   - Submits and waits for the assistant **turn**.
   - If `generateImage` and `saveAs` are set: opens the image **Share** sheet, triggers **Download**, moves the file from `media/downloads/` into the configured output path, then closes the modal.

On startup, [`getJobs()`](src/jobs.ts) also writes a **JSON snapshot** of all jobs (resolved paths and prompts) next to your generated assets for debugging.

---

## Relationship to `panorama-framework`

| Location | Role |
|----------|------|
| [`panorama-framework`](https://github.com/lexblagus/panorama-framework) | Canonical **docs**, **`prompts/`** markdown, **`refs/R1/`** inputs, **`outputs/generated/`** (and related outputs). |
| **This repo** (`panorama-robot`) | **Automation only**: browser control, retries, downloads, bridge compositing. |

Paths into the framework are controlled by **`jobs.absolutePathPrefix`**. The default is a **relative** path (`../repo-framework`) resolved from this package’s root (the directory that contains `package.json`) using [`resolveConfigPathPrefix`](src/aux.ts), so the two repos can sit side by side on disk.

---

## Prerequisites

- **Node.js** (compatible with the version implied by [`.nvmrc`](.nvmrc) / [`package.json`](package.json) / lockfile).
- **Chromium** (or Chrome) installed where your local `config.json` `bot.chromePath` points. Usually installed via Puppeteer.
- A **ChatGPT** account that can use the features your jobs require (model, image generation, uploads). A free account usually does not support massive image generation.
- A checkout of **`repo-framework`** (or another tree) whose `prompts/`, `refs/R1/`, and `outputs/generated/` layout matches the paths in your local `config.json`.

---

## Configuration

A versioned template lives in [`config.sample.json`](config.sample.json). Copy it to `config.json` before running, then adjust the values for your account, browser, and local paths. All runtime knobs are read from your local `config.json`.

- **`service`** — `url` (ChatGPT entry), `loginEmail` (used for the email field). Treat `loginEmail` as **sensitive**; avoid committing real credentials to a public remote.
- **`jobs`** — Framework root and naming:
  - `absolutePathPrefix` — e.g. `../repo-framework`; resolved to an absolute path from the package root.
  - `promptsFolder`, `generatedFolder`, `refsR1Folder` — segments under that root.
  - `generationPrefix`, `initialFileIndex`, `imageSuffix`, `mdSuffix`, `jsonSuffix`, `notProvided`, `R1` (reference image basenames), `samples`, `variations` — drive filenames and how many jobs [`src/jobs.ts`](src/jobs.ts) expands.
- **`bridgeImage`** — Width, height, and crop widths Sharp uses when stitching **bridge** images between tiles.
- **`bot`** — `chromePath`, typing delay, selector and upload timeouts, retry counts, and other wait tuning used by [`src/aux.ts`](src/aux.ts).

---

## Install and run

```bash
cp config.sample.json config.json
# edit config.json for your machine and account
nvm use # optional if you use Node Version Manager
npm install
npm run dev
```

- **`npm run start`** runs `node dist/index.js` and expects a prior **`npm run build`**.
- **`npm run dev`** compiles once then runs the app.
- **`npm run watch`** recompiles and restarts on changes (useful while editing selectors or flow).

---

## Project layout

| Path | Purpose |
|------|---------|
| [`src/index.ts`](src/index.ts) | Main flow: browser connect, login, job loop, share/download. |
| [`src/jobs.ts`](src/jobs.ts) | Builds `Job[]` from config + prompt files; writes job JSON snapshot. |
| [`src/aux.ts`](src/aux.ts) | Logging, retries, locators, file helpers, `resolveConfigPathPrefix`, downloads. |
| [`src/generate-bridge.ts`](src/generate-bridge.ts) | Sharp-based bridge PNGs between adjacent tiles. |
| [`config.sample.json`](config.sample.json) | Versioned template for service URL, framework paths, bot timing, and bridge geometry. |
| `config.json` | Local runtime config copied from `config.sample.json`; ignored by Git and not committed. |
| `media/downloads/` | Staging for browser downloads before they are moved to framework `outputs/generated/`. |

---

## Limitations and operator notes

- **MFA** is not automated; you must complete it when the script pauses for login.
- **Selectors** target the current ChatGPT DOM; product updates can break them without warning.
- **Headless** is off by design (`headless: false` in code); the run is meant to be watched.
- If a control **exists in DevTools** but **automation never “clicks through”**, a full-viewport overlay may be winning hit-testing at the default click point; you may need a small code change (for example a DOM `click()` or different scroll/selector) for that step.

---

## License and author

- **License:** ISC (see [`package.json`](package.json)).
- **Author:** Lexa Blagus \<lexa@blag.us\>
