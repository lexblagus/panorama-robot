import { createRequire } from "node:module";
import { connect } from "puppeteer-real-browser";
import type { PuppeteerExtraPlugin } from "puppeteer-extra";
import config from "../config.json" with { type: "json" };
import getJobs from "./jobs.js";
import {
  click,
  clickChildWithText,
  getElementHandle,
  getElementHandleWithin,
  log,
  saveDownloadedFile,
  setInnerText,
  stale,
  typeWithNewlines,
  withRetries,
  wait,
  waitForSelectorAcrossNavigations,
} from "./aux.js";
import type { Job } from "./jobs.js";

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
  log("H1", "SETUP");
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
      chromePath: config.bot.chromePath,
    },
  });

  page.on("framenavigated", (frame) =>
    log("dim", `Navigated to "${frame.url()}"`),
  );
  log("log", "Initialized");

  // ————————————————————————————————————————————————————————————————————————————————
  log("H1", "OPEN");
  await page.goto(privateData.url, { waitUntil: "domcontentloaded" });

  log("log", "Dismiss cookies");
  const handleCookiesCloseButton = await withRetries(() =>
    getElementHandle(
      page,
      "button[data-testid='close-button']",
      "cookies close button",
    ),
  );
  if (handleCookiesCloseButton) {
    await handleCookiesCloseButton.click();
  }

  // ————————————————————————————————————————————————————————————————————————————————
  log("H1", "LOGIN");

  const selectorLoginButton = "button[data-testid='login-button']";
  const handleLoginButton = await withRetries(() =>
    getElementHandle(page, selectorLoginButton, "login button"),
  );

  if (handleLoginButton) {
    await handleLoginButton.click();
  }
  await wait();

  // const selectorEmailTextbox = "input#email";
  const selectorEmailTextbox = "input[type='email']";
  await withRetries(() =>
    getElementHandle(page, selectorEmailTextbox, "Email textbox"),
  );

  await page.type(selectorEmailTextbox, privateData.id, {
    delay: config.bot.typingDelay,
  });

  const selectorContinueButton =
    "[data-testid='login-form'] button[type='submit']";
  await withRetries(() =>
    click(page, selectorContinueButton, "continue button"),
  );

  log("H3", "User: please fill MFA code");
  const selectorLoggedIn = "[data-testid='accounts-profile-button']";
  await withRetries(() =>
    waitForSelectorAcrossNavigations(page, selectorLoggedIn),
  );

  // ————————————————————————————————————————————————————————————————————————————————
  log("H1", "JOBS");

  const jobs: Job[] = getJobs();
  const activeJobsLength = jobs.filter((j) => j.active).length;
  log("log", `Quantity: ${activeJobsLength}/${jobs.length}`);

  for (let jobIndex = 0; jobIndex < jobs.length; jobIndex++) {
    await (async (job: Job) => {
      log(
        "H1",
        `Job ${jobIndex + 1}/${jobs.length}: "${job.name}" ${job.active ? "" : "NOT ACTIVE"}`,
      );
      // log("dim", JSON.stringify(job.prompt, null, 2));

      if (job.active) {
        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.onBeforeJob) {
          log("H2", "Before job");
          await job.onBeforeJob(job);
          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("H2", "New chat");
        const selectorNewChatLink = "a[data-testid='create-new-chat-button']";
        await withRetries(() =>
          click(page, selectorNewChatLink, "New chat button"),
        );
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.model) {
          log("H2", "Model");
          const model = job.model;

          // const selectorModelDropdownButton = "header button";
          const selectorModelDropdownButton =
            'button[data-testid="model-switcher-dropdown-button"]';
          await withRetries(() =>
            click(page, selectorModelDropdownButton, "Model selector button"),
          );
          await wait();

          const selectorModelChooser =
            "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitem']";
          await withRetries(() =>
            clickChildWithText(page, selectorModelChooser, model),
          );

          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.generateImage) {
          log("H2", "Generate image");

          const selectorPlus1 = "button#composer-plus-btn";
          await withRetries(() =>
            click(page, selectorPlus1, "Plus button (for image generation)"),
          );

          await wait();

          const selectorCreateImage =
            "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitemradio']";
          await withRetries(() =>
            getElementHandle(
              page,
              selectorCreateImage,
              "create image menu item",
            ),
          );

          await withRetries(() =>
            clickChildWithText(page, selectorCreateImage, "Create image"),
          );

          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.uploads) {
          log("H2", "Upload files");
          log("log", `Quantity: "${job.uploads.length}" files`);

          for (const [uploadIndex, uploadItem] of job.uploads.entries()) {
            await (async (fileToUpload) => {
              log("H3", `Upload #${uploadIndex + 1}`);
              log("log", `File "${fileToUpload}"`);

              const selectorPlus2 = "button#composer-plus-btn";
              await withRetries(() =>
                click(page, selectorPlus2, "Plus button (for upload)"),
              );

              await wait();

              const selectorCreateImage =
                "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitem']";
              await withRetries(() =>
                getElementHandle(
                  page,
                  selectorCreateImage,
                  "upload files menu item",
                ),
              );

              const chooserPromise = page.waitForFileChooser();
              await withRetries(() =>
                clickChildWithText(
                  page,
                  selectorCreateImage,
                  "Add photos & files",
                ),
              );
              const chooser = await chooserPromise;

              await chooser.accept([fileToUpload]);

              const selectorSubmitPrompt1 = "button#composer-submit-button";
              await withRetries(() =>
                getElementHandle(
                  page,
                  selectorSubmitPrompt1,
                  "submit button re-enabled",
                  config.bot.uploadTimeout,
                ),
              );
              await wait();
            })(uploadItem);
          }
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("H2", "Prompt");
        const selectorPrompt = "#prompt-textarea";
        const handlePromptTextbox = await withRetries(() =>
          getElementHandle(page, selectorPrompt, "prompt textbox"),
        );
        // await withRetries(() => setInnerText(handlePromptTextbox, job.prompt));
        await handlePromptTextbox?.focus();
        await typeWithNewlines(
          page,
          job.prompt,
          {
            delay: config.bot.typingDelay,
          },
          "prompt text",
        );
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("H2", "Submit");
        const selectorSubmitPrompt2 = "button#composer-submit-button";
        await withRetries(() =>
          click(page, selectorSubmitPrompt2, "Prompt submit button"),
        );
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("H2", "Wait for reply");
        const articleNumber = 2;
        const selectorArticle = `article[data-testid="conversation-turn-${articleNumber}"]`;
        const handleCurrentArticle = await withRetries(() =>
          getElementHandle(
            page,
            selectorArticle,
            `conversation article #${articleNumber}`,
          ),
        );
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.generateImage && job.saveAs) {
          log("H2", "Save image");
          const saveAs = job.saveAs;
          log("log", `To "${saveAs}"`);
          const selectorDownloadButton =
            'button[aria-label="Download this image"]';

          // TODO: "too quickly / error, try again" and "I prefer this response"

          const handleDownloadImage = await withRetries(() =>
            /*
            getElementHandleWithin(
              handleCurrentArticle,
              selectorDownloadButton,
              "download image button",
              config.bot.generationTimeout,
            ),
            */
            getElementHandle(
              page,
              selectorDownloadButton,
              "download image button",
              config.bot.generationTimeout,
            ),
          );

          if (!handleDownloadImage) {
            await stale("Download button not found");
          }
          await wait();

          await withRetries(() =>
            saveDownloadedFile(page, saveAs, () =>
              handleDownloadImage?.click(),
            ),
          );
          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.onAfterJob) {
          log("H2", "After job");
          await job.onAfterJob(job);
          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("log", "Job finished");
        await wait();
        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
      } else {
      }
    })(jobs[jobIndex]);
  }

  // ————————————————————————————————————————————————————————————————————————————————
  await browser.close();
  log("H1", "Done!");
}

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

await main();
