import { createRequire } from "node:module";
import { connect } from "puppeteer-real-browser";
import type { PuppeteerExtraPlugin } from "puppeteer-extra";
import config from "../config.json" with { type: "json" };
import getJobs from "./jobs.js";
import {
  click,
  clickChildWithText,
  getElementHandle,
  log,
  saveDownloadedFile,
  setInnerText,
  stale,
  typeWithNewlines,
  withRetries,
  wait,
  waitForSelectorAcrossNavigations,
  getHandlerWithText,
} from "./aux.js";
import type { Job } from "./jobs.js";

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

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
  await page.goto(config.service.url, { waitUntil: "domcontentloaded" });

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
  log("H1", "LOGIN");

  const selectorLoginButton = "button[data-testid='login-button']";
  const handleLoginButton = await getElementHandle(
    page,
    selectorLoginButton,
    "login button",
  );

  if (handleLoginButton) {
    await handleLoginButton.click();
  }
  await wait();

  // const selectorEmailTextbox = "input#email";
  const selectorEmailTextbox = "input[type='email']";
  await getElementHandle(page, selectorEmailTextbox, "Email textbox");

  await page.type(selectorEmailTextbox, config.service.loginEmail, {
    delay: config.bot.typingDelay,
  });

  const selectorContinueButton =
    "[data-testid='login-form'] button[type='submit']";
  await click(page, selectorContinueButton, "continue button");

  await wait();

  log("H3", "User: please fill MFA code");
  const selectorLoggedIn = "[data-testid='accounts-profile-button']";
  await waitForSelectorAcrossNavigations(page, selectorLoggedIn);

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
        
        const selectorNewChatLink = "aside a[data-testid='create-new-chat-button']";
        await click(page, selectorNewChatLink, "New chat button");
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.model) {
          log("H2", "Model");
          const model = job.model;

          // const selectorModelDropdownButton = "header button";
          const selectorModelDropdownButton =
            'button[data-testid="model-switcher-dropdown-button"]';
          await click(page, selectorModelDropdownButton, "Model selector button");
          await wait();

          const selectorModelChooser =
            "[data-radix-popper-content-wrapper] [role='menu'] [role='menuitemradio']"; // previouslly 'menuitem'
          await clickChildWithText(page, selectorModelChooser, model);

          await wait();
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.generateImage) {
          log("H2", "Generate image");

          const selectorPlus1 = "button#composer-plus-btn";
          await click(page, selectorPlus1, "Plus button (for image generation)");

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
        if (job.uploads) {
          log("H2", "Upload files");
          log("log", `Quantity: "${job.uploads.length}" files`);

          for (const [uploadIndex, uploadItem] of job.uploads.entries()) {
            await (async (fileToUpload) => {
              log("H3", `Upload #${uploadIndex + 1}`);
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
                config.bot.uploadTimeout,
              );
              await wait();
            })(uploadItem);
          }
        }

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("H2", "Prompt");
        const selectorPrompt = "#prompt-textarea";
        const handlePromptTextbox = await getElementHandle(
          page,
          selectorPrompt,
          "prompt textbox",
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
        await click(page, selectorSubmitPrompt2, "Prompt submit button");
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        log("H2", "Wait for reply");
        const articleNumber = 2;
        const selectorArticle = `[data-testid="conversation-turn-${articleNumber}"]`; // `article` or `section` tag
        await getElementHandle(
          page,
          selectorArticle,
          `conversation article #${articleNumber}`,
        );
        await wait();

        // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
        if (job.generateImage && job.saveAs) {
          log("H2", "Save image");
          const saveAs = job.saveAs;
          log("log", `To "${saveAs}"`);

          // TODO: "too quickly / error, try again" and "I prefer this response"
          
          log("dim", "Clicking on image share");
          const selectorShareButton = "button[aria-label='Share this image']";
          await click(page, selectorShareButton, "Image share button");

          log("dim", "Get download button handler");
          const handleDownloadImage = await getHandlerWithText(page, 'div[role="dialog"][aria-description="Share sheet"] button', "Download", "download button");
          
          if (!handleDownloadImage) {
            await stale("Download button not found");
          }
          await wait();

          await withRetries(() =>
            saveDownloadedFile(page, saveAs, () =>
              handleDownloadImage?.click(),
            ),
          );

          const selectorCloseButton = "button[data-testid='close-button']";
          await click(page, selectorCloseButton, "Close modal button");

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
      }
    })(jobs[jobIndex]);
  }

  // ————————————————————————————————————————————————————————————————————————————————
  await browser.close();
  log("H1", "Done!");
}

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

await main();
