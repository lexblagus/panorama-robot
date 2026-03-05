import { createRequire } from "node:module";
import { connect, PageWithCursor } from "puppeteer-real-browser";
import type { PuppeteerExtraPlugin } from "puppeteer-extra";
import type { ElementHandle } from "rebrowser-puppeteer-core";

// ————————————————————————————————————————————————————————————————————————————————

const privateData = {
  url: "https://chatgpt.com",
  id: "lex@blag.us",
  password: "1qaz@WSX",
};

// 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰

const config = {
  typingDelay: 50,
  waitBetweenPagesPool: 2500,
  mfaCodeWait: 1000 * 60 * 5,
  inBetweenTimer: 2500,
  selectorVisibilityTimeout: 15000,
  finishingWait: 1000 * 60 * 2,
};

// 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰

const jobs = [
  {
    name: "Development",
    image: true,
    uploads: [
      // ?
    ],
    prompt: "Photorealistic ultra-wide aerial panorama of a dense modern megacity, captured from elevated drone perspective, rectilinear optics, extreme city depth, detailed skyscrapers, natural daylight, cinematic lighting, sharp architectural detail, realistic atmosphere, 8k photography",
    saveAs: "…",
  },
];

// 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰

const require = createRequire(import.meta.url);
const clickAndWait =
  require("puppeteer-extra-plugin-click-and-wait") as () => PuppeteerExtraPlugin;

// ————————————————————————————————————————————————————————————————————————————————

async function waitForSelectorAcrossNavigations(
  page: PageWithCursor,
  selector: string,
  timeoutMs: number,
): Promise<ElementHandle<Element>> {
  console.log("Wait for selector across navigations");

  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      const handle = await page.waitForSelector(selector, {
        visible: true,
        timeout: config.waitBetweenPagesPool,
      });

      if (handle) {
        console.log("Found element after navigations");
        return handle;
      }
    } catch (err) {
      if (err instanceof Error) {
        const isTimeout = err.name === "TimeoutError";
        const isContextGone =
          /Execution context was destroyed|Cannot find context/i.test(
            err.message,
          );
        console.log("Waiting to be logged in…");
        if (isTimeout || isContextGone) continue;
      }

      // Ignorable errors like `ProtocolError: Waiting for selector … failed: Protocol error (Runtime.callFunctionOn): Argument should belong to the same JavaScript world as target object`
      // console.log("Error: ", err);
      // throw err;
    }
  }

  console.log("Timed out looking for element");
  throw new Error(`Timed out waiting for ${selector}`);
}

// ————————————————————————————————————————————————————————————————————————————————

async function main() {
  // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
  // Setup
  const { page, browser } = await connect({
    args: [
      // "--start-maximized",
      // "--auto-open-devtools-for-tabs"
    ],
    turnstile: true,
    headless: false,
    // disableXvfb: true,
    connectOption: {
      defaultViewport: null,
    },
    plugins: [clickAndWait()],
    customConfig: {
      chromePath:
        "/Users/blagus/Library/Caches/ms-playwright/chromium-1140/chrome-mac/Chromium.app/Contents/MacOS/Chromium",
    },
  });

  page.on("framenavigated", (frame) =>
    console.log(`Navigated to ${frame.url()}`),
  );

  // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
  console.log("Opening…");
  await page.goto(privateData.url, { waitUntil: "domcontentloaded" });

  // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
  console.log("Dismiss cookies…");
  const elCookiesCloseButton = await page
    .waitForSelector("button[data-testid='close-button']", {
      visible: true,
      timeout: config.selectorVisibilityTimeout,
    })
    .catch(() => null);
  if (elCookiesCloseButton) {
    await elCookiesCloseButton.click();
    console.log("Closed cookies message");
  }

  // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
  console.log("Login…");
  const elLoginButton = await page
    .waitForSelector("button[data-testid='login-button']", {
      visible: true,
      timeout: config.selectorVisibilityTimeout,
    })
    .catch(() => null);
  if (elLoginButton) {
    await elLoginButton.click();
    console.log("Login button clicked");
  }

  console.log("Filling email…");
  const selectorEmailTextbox = "input#email";
  await page.waitForSelector(selectorEmailTextbox, {
    visible: true,
    timeout: config.selectorVisibilityTimeout,
  });
  await page.type(selectorEmailTextbox, privateData.id, {
    delay: config.typingDelay,
  });

  console.log("Continue…");
  const selectorContinueButton =
    "[data-testid='login-form'] button[type='submit']";
  await page.click(selectorContinueButton);

  console.log("▬▶ Wait for MFA code…");
  const selectorLoggedIn = "[data-testid='accounts-profile-button']";
  await waitForSelectorAcrossNavigations(
    page,
    selectorLoggedIn,
    config.mfaCodeWait,
  );

  // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
  // console.log("Prompt…");

  for (const item of jobs) {
    await (async (job) => {
      console.log(`Job: "${job.name}"`);

      if (job.image) {
        console.log("Is image");

        const selectorPlus = "button#composer-plus-btn";
        await page.waitForSelector(selectorPlus, {
          visible: true,
          timeout: config.selectorVisibilityTimeout,
        });
        await page.click(selectorPlus);
        console.log("…plus clicked");

        console.log("In between waiting…");
        await new Promise((resolve) => setTimeout(resolve, config.inBetweenTimer));

        const selectorCreateImage =
          "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitemradio']";
        await page.waitForSelector(selectorCreateImage, {
          visible: true,
          timeout: config.selectorVisibilityTimeout,
        });
        console.log("…menu found");
        await page.$$eval(
          selectorCreateImage,
          (elements, text) => {
            const target = elements.find((el) =>
              (el.textContent ?? "").includes(text),
            );
            if (!target) return false;
            console.log('…menu item found');
            (target as HTMLElement).click();
            return true;
          },
          "Create image",
        );
      }

      console.log("In between waiting…");
      await new Promise((resolve) => setTimeout(resolve, config.inBetweenTimer));

      // const selectorAddFiles = "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitem']";

      const selectorPrompt = "#prompt-textarea";
      await page.waitForSelector(selectorPrompt, {
        visible: true,
        timeout: config.selectorVisibilityTimeout,
      });
      await page.focus(selectorPrompt);
      await page.keyboard.type(jobs[0].prompt, { delay: config.typingDelay });

      const selectorSubmitPrompt = "button#composer-submit-button";
      console.log("In between waiting…");
      await new Promise((resolve) => setTimeout(resolve, config.inBetweenTimer));
      await page.click(selectorSubmitPrompt);
    })(item);
  }

  // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
  // console.log("Finishing…");
  // await new Promise((resolve) => setTimeout(resolve, config.finishingWait));
  console.log("▬▶ Stale");
  await new Promise(() => {});
  await browser.close();
  console.log("Done!");
}

// ————————————————————————————————————————————————————————————————————————————————

await main();
