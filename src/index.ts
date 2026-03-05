import { createRequire } from "node:module";
import { connect } from "puppeteer-real-browser";
import type { PuppeteerExtraPlugin } from "puppeteer-extra";
import config from "./config.json" with { type: "json" };
import jobs from "./jobs.json" with { type: "json" };
import {
  click,
  clickChildWithText,
  getElementHandle,
  getElementHandleWithin,
  log,
  stale,
  typeWithNewlines,
  wait,
  waitForSelectorAcrossNavigations,
} from "./aux.js";
import chalk from "chalk";

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

const privateData = {
  url: "https://chatgpt.com",
  id: "lex@blag.us",
};

// ————————————————————————————————————————————————————————————————————————————————

const require = createRequire(import.meta.url);
const clickAndWait =
  require("puppeteer-extra-plugin-click-and-wait") as () => PuppeteerExtraPlugin;

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

async function main() {
  // ————————————————————————————————————————————————————————————————————————————————
  log("title", "SETUP");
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
      chromePath: config.chromePath,
    },
  });

  page.on("framenavigated", (frame) =>
    log("dim", `Navigated to "${frame.url()}"`),
  );
  log("log", "Initialized");

  // ————————————————————————————————————————————————————————————————————————————————
  log("title", "OPEN");
  await page.goto(privateData.url, { waitUntil: "domcontentloaded" });

  log("log", "Dismiss cookies");
  const handleCookiesCloseButton = await getElementHandle(
    page,
    "button[data-testid='close-button']",
    "cookies close button",
  );
  if (handleCookiesCloseButton) {
    await handleCookiesCloseButton.click();
  }

  // ————————————————————————————————————————————————————————————————————————————————
  log("title", "LOGIN");

  const selectorLoginButton = "button[data-testid='login-button']";
  const handleLoginButton = await getElementHandle(
    page,
    selectorLoginButton,
    "login button",
  );

  if (handleLoginButton) {
    await handleLoginButton.click();
  }

  const selectorEmailTextbox = "input#email";
  await getElementHandle(page, selectorEmailTextbox, "Email textbox");

  await page.type(selectorEmailTextbox, privateData.id, {
    delay: config.typingDelay,
  });

  const selectorContinueButton =
    "[data-testid='login-form'] button[type='submit']";
  await click(page, selectorContinueButton, "continue button");

  log("info", "User: please fill MFA code");
  const selectorLoggedIn = "[data-testid='accounts-profile-button']";
  await waitForSelectorAcrossNavigations(page, selectorLoggedIn);

  // ————————————————————————————————————————————————————————————————————————————————
  log("title", "JOBS");

  let conversationIndex = 1;

  for (const [jobIndex, jobItem] of jobs.entries()) {
    await (async (job) => {
      if (job.active) {
        log("subtitle", `Job #${jobIndex + 1}: "${job.name}"`);

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.model) {
          log("log", "Model");

          // const selectorModelChooser = "button[data-testid='model-switcher-dropdown-button']";
          const selectorModelDropdownButton = "header button";
          await click(
            page,
            selectorModelDropdownButton,
            "Model selector button",
          );

          await wait();

          const selectorModelChooser =
            "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitem']";
          await clickChildWithText(page, selectorModelChooser, job.model);

          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("subtitle", "New chat");
        const selectorNewChatLink = "a[data-testid='create-new-chat-button']";
        await click(page, selectorNewChatLink, "New chat button");

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.image) {
          log("subtitle", "Generate image");

          const selectorPlus1 = "button#composer-plus-btn";
          await click(
            page,
            selectorPlus1,
            "Plus button (for image generation)",
          );

          await wait();

          const selectorCreateImage =
            "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitemradio']";
          await getElementHandle(
            page,
            selectorCreateImage,
            "create image menu item",
          );

          await clickChildWithText(page, selectorCreateImage, "Create image");

          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.uploads && job.uploads.length > 0) {
          log("subtitle", "Upload files");

          for (const item of job.uploads) {
            await (async (fileToUpload) => {
              log("info", "Upload");
              log("log", `File "${fileToUpload}"`);

              const selectorPlus2 = "button#composer-plus-btn";
              await click(page, selectorPlus2, "Plus button (for upload)");

              await wait();

              const selectorCreateImage =
                "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitem']";
              await getElementHandle(
                page,
                selectorCreateImage,
                "upload files menu item",
              );

              const chooserPromise = page.waitForFileChooser();
              await clickChildWithText(
                page,
                selectorCreateImage,
                "Add photos & files",
              );
              const chooser = await chooserPromise;

              await chooser.accept([fileToUpload]);

              const selectorSubmitPrompt1 = "button#composer-submit-button";
              await getElementHandle(
                page,
                selectorSubmitPrompt1,
                "submit button re-enabled",
                config.uploadTimeout,
              );
              await wait();
            })(item);
          }
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("subtitle", "Prompt");
        const selectorPrompt = "#prompt-textarea";
        const handlePromptTextbox = await getElementHandle(
          page,
          selectorPrompt,
          "prompt textbox",
        );

        await handlePromptTextbox?.focus();
        await typeWithNewlines(
          page,
          job.prompt,
          {
            delay: config.typingDelay,
          },
          "prompt text",
        );

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("subtitle", "Submit");
        const selectorSubmitPrompt2 = "button#composer-submit-button";
        await click(page, selectorSubmitPrompt2, "Prompt submit button");
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("subtitle", "Wait for reply");
        const articleNumber = 2 * conversationIndex;
        const selectorArticle = `article[data-testid="conversation-turn-${articleNumber}"]`; // data-turn="assistant"
        const handleCurrentArticle = await getElementHandle(
          page,
          selectorArticle,
          `conversation article #${articleNumber}`,
        );

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.image && job.saveAs) {
          log("subtitle", "Save image");
          const selectorDownloadButton =
            'button[aria-label="Download this image"]';

          const handleDownloadImage = await getElementHandleWithin(
            handleCurrentArticle,
            selectorDownloadButton,
            "download image button",
            config.generationTimeout
          );

          if(!handleDownloadImage){
            await stale('Download button not found');
          }

          handleDownloadImage?.click();

          // TODO: save downloaded file
          //...
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        // Continue next job…
        log("log", "Wait step to finish");
        // …

        conversationIndex++;
        await wait();
      } else {
        log("subtitle", `Job #${jobIndex + 1}: "${job.name}": NOT ACTIVE`);
      }
    })(jobItem);
  }

  // ————————————————————————————————————————————————————————————————————————————————
  await stale('proccess finished');
  await browser.close();
  log("title", "Done!");
}

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

await main();
