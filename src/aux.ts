import { readFileSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import chalk from "chalk";
import config from "../config.json" with { type: "json" };
import type { PageWithCursor } from "puppeteer-real-browser";
import type {
  ElementHandle,
  KeyboardTypeOptions,
} from "rebrowser-puppeteer-core";

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

export type Levels = "H1" | "H2" | "H3" | "warning" | "error" | "dim" | "log";

export function log(
  level: Levels = "log",
  message: string,
  columns: number = 80,
) {
  if (level === "H1") {
    console.log("");
    const halfEmpty = Math.ceil((columns - message.length) / 2);
    console.log(
      chalk.bgWhite.black(
        `${" ".repeat(halfEmpty)}${message}${" ".repeat(halfEmpty)}`,
      ),
    );
    return;
  }
  if (level === "H2") {
    console.log("");
    console.log(chalk.bgWhite.black(message));
    return;
  }
  if (level === "H3") {
    console.log(chalk.bold.blue(message));
    return;
  }
  if (level === "warning") {
    console.log(chalk.yellow(message));
    return;
  }
  if (level === "error") {
    console.log(chalk.bold.red(message));
    return;
  }
  if (level === "dim") {
    console.log(chalk.dim(message));
    return;
  }
  console.log(message);
}

// ————————————————————————————————————————————————————————————————————————————————

export async function withRetries<T>(
  fn: () => Promise<T>,
  attempts: number = config.bot.tryAgainAttempts,
  delayMs: number = config.bot.tryAgainDelayBetween,
): Promise<T> {
  const maxAttempts = Math.max(1, attempts);
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if(attempt > 1){
      log("warning", `Atempt #${attempt}…`);
    }
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  log("error", `ERROR: '${lastError}'`);
  await stale(String(lastError));
  throw lastError;
}

// ————————————————————————————————————————————————————————————————————————————————

export function readFile(absPath: string): string {
  return readFileSync(absPath, "utf8");
}

// ————————————————————————————————————————————————————————————————————————————————

export function getPromptBlocks(fullContents: string): string[] {
  const lines = fullContents.split(/\r?\n/);
  const blocks: string[] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (/^>(?:\s|$)/.test(line)) {
      current.push(line.replace(/^>\s?/, ""));
      continue;
    }

    if (current.length > 0) {
      blocks.push(current.join("\n"));
      current = [];
    }
  }

  if (current.length > 0) {
    blocks.push(current.join("\n"));
  }

  return blocks;
}

// ————————————————————————————————————————————————————————————————————————————————

export function getFilename(
  generationPrefix: string,
  imageSuffix: string,
  initialFileIndex: number,
): (interfix: string, sample?: number, variation?: number) => string {
  let fileIndex = initialFileIndex;
  return (interfix: string, sample?: number, variation?: number) => {
    const filename = [
      generationPrefix,
      `-${String(fileIndex).padStart(3, "0")}`,
      sample ? `-${String(sample).padStart(2, "0")}` : '',
      variation ? `-${String(variation).padStart(2, "0")}`: '',
      `-${interfix}`,
      imageSuffix,
    ].join("");
    fileIndex++;
    return filename;
  };
}

// ————————————————————————————————————————————————————————————————————————————————

/** Package root (directory containing `package.json`), stable when running from `dist/`. */
const PACKAGE_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

/**
 * Resolve `config.jobs.absolutePathPrefix` to a real path: absolute values are
 * normalized; relative values are resolved from the package root.
 */
export function resolveConfigPathPrefix(prefix: string): string {
  if (path.isAbsolute(prefix)) {
    return path.normalize(prefix);
  }
  return path.resolve(PACKAGE_ROOT, prefix);
}

// ————————————————————————————————————————————————————————————————————————————————

export function saveAs(
  absolutePathPrefix: string,
  generatedFolder: string,
): (filename: string) => string {
  return (filename: string) =>
    path.join(absolutePathPrefix, generatedFolder, filename);
}

// ————————————————————————————————————————————————————————————————————————————————

export function uploadR1<T extends Record<string, string>>(
  absolutePathPrefix: string,
  refsR1Folder: string,
  imageSuffix: string,
  r1: T,
): (tile: keyof T) => string {
  return (tile: keyof T) =>
    path.join(absolutePathPrefix, refsR1Folder, r1[tile] + imageSuffix);
}

// ————————————————————————————————————————————————————————————————————————————————

export async function setInnerText(
  handler: ElementHandle<Element> | null,
  value: string,
): Promise<void> {
  if (!handler) {
    throw new Error(`Handler not found`);
  }
  await withRetries(async () => {
    await handler.evaluate((el, nextValue) => {
      const element = el as HTMLElement;
      element.focus();
      const fragment = document.createDocumentFragment();
      const lines = nextValue.split(/\r?\n/);
      lines.forEach((line, index) => {
        if (index > 0) {
          fragment.appendChild(document.createElement("br"));
        }
        fragment.appendChild(document.createTextNode(line));
      });
      element.replaceChildren(fragment);
      element.dispatchEvent(new Event("input", { bubbles: true }));
    }, value);
  });
}

// ————————————————————————————————————————————————————————————————————————————————

export async function wait(
  timeout: number = config.bot.justWait,
): Promise<void> {
  log("dim", "Just wait…");
  await new Promise((resolve) => setTimeout(resolve, timeout));
}

// ————————————————————————————————————————————————————————————————————————————————

export async function stale(reason: string = ""): Promise<void> {
  log("error", `STALE${reason ? `: ${reason}` : ""}`);
  await new Promise(() => {});
}

// ————————————————————————————————————————————————————————————————————————————————

export async function waitForSelectorAcrossNavigations(
  page: PageWithCursor,
  selector: string,
  waitForUser: number = config.bot.waitForUser,
  waitBetweenPages: number = config.bot.waitBetweenPages,
): Promise<ElementHandle<Element>> {
  log("log", "Wait for selector across navigations");

  const deadline = Date.now() + waitForUser;

  while (Date.now() < deadline) {
    try {
      const handle = await withRetries(() =>
        page.locator(selector).setTimeout(waitBetweenPages).waitHandle(),
      );

      if (handle) {
        log("log", "Found element after navigations");
        return handle;
      }
    } catch (err) {
      if (err instanceof Error) {
        const isTimeout = err.name === "TimeoutError";
        const isContextGone =
          /Execution context was destroyed|Cannot find context/i.test(
            err.message,
          );
        log("dim", "Waiting for selector accross navigations…");
        if (isTimeout || isContextGone) continue;
      }

      // Ignorable errors like `ProtocolError: Waiting for selector … failed: Protocol error (Runtime.callFunctionOn): Argument should belong to the same JavaScript world as target object`
      // log("log", "Error: ", err);
      // throw err;
    }
  }

  // log("error", "Timed out looking for element");
  throw new Error(`Timed out waiting for "${selector}"`);
}

// ————————————————————————————————————————————————————————————————————————————————

export async function getElementHandle(
  page: PageWithCursor,
  selector: string,
  description: string,
  timeout: number = config.bot.selectorTimeout,
): Promise<ElementHandle<Element> | null> {
  const handle = await withRetries(async () => {
    const found = await page.locator(selector).setTimeout(timeout).waitHandle();
    if (!found) {
      throw new Error(`Handler for "${description}" not found`);
    }
    return found;
  });

  if (handle) {
    log("log", `Handler for "${description}" found`);
  }
  return handle;
}

// ————————————————————————————————————————————————————————————————————————————————

export async function getElementHandleWithin(
  withinElementHandler: ElementHandle<Element> | null,
  selector: string,
  description: string,
  timeout: number = config.bot.selectorTimeout,
): Promise<ElementHandle<Element> | null> {
  if (!withinElementHandler) return null;

  const handle = await withRetries(async () => {
    const found = await withinElementHandler.waitForSelector(selector, {
      timeout,
    });
    if (!found) {
      throw new Error(`Handler for "${description}" not found`);
    }
    return found;
  });

  if (handle) {
    log("log", `Handler for "${description}" found`);
  }
  return handle;
}

// ————————————————————————————————————————————————————————————————————————————————

export async function click(
  page: PageWithCursor,
  selector: string,
  description: string,
): Promise<boolean> {
  log("dim", `Clicking "${selector}"`);
  await withRetries(() =>
    page.locator(selector).setTimeout(config.bot.selectorTimeout).click(),
  );
  log("log", `Clicked ${description}`);
  return true;
}

// ————————————————————————————————————————————————————————————————————————————————

export async function clickChildWithText(
  page: PageWithCursor,
  selector: string,
  text: string,
): Promise<boolean> {
  if (!page) {
    throw new Error("Page not initialized");
  }

  log("dim", `Clicking "${selector}"`);
  const handle = await getHandlerWithText(
    page,
    selector,
    text,
    `child with text "${text}"`,
  );
  await handle?.click();

  log("log", `Child element with text clicked: "${text}"`); // result.outerHTML
  return true;
}

// ————————————————————————————————————————————————————————————————————————————————

export async function getHandlerWithText(
  page: PageWithCursor,
  selector: string,
  text: string,
  description: string,
  timeout: number = config.bot.selectorTimeout,
): Promise<ElementHandle<Element> | null> {
  const normalizedNeedle = text.trim().toLowerCase();
  const handle = await withRetries(async () => {
    const selectorHandle = await page
      .locator(selector)
      .setTimeout(timeout)
      .waitHandle();
    await selectorHandle?.dispose();

    const elements = (await page.$$(selector)) as Array<ElementHandle<Element>>;
    for (const element of elements) {
      const textContent = await element.evaluate((el) =>
        (el.textContent ?? "").trim().toLowerCase(),
      );
      if (textContent.includes(normalizedNeedle)) {
        return element;
      }
      await element.dispose();
    }

    throw new Error(`Handler for "${description}" not found`);
  });

  if (handle) {
    log("log", `Handler for "${description}" found`);
  }
  return handle;
}

// ————————————————————————————————————————————————————————————————————————————————

type SaveDownloadedFileOptions = {
  downloadDir?: string;
  timeoutMs?: number;
  pollMs?: number;
};

export async function saveDownloadedFile(
  page: PageWithCursor,
  saveAs: string,
  triggerDownload: () => void | Promise<void>,
  options: SaveDownloadedFileOptions = {},
): Promise<string> {
  const downloadDir = path.resolve(options.downloadDir ?? "media/downloads");
  await fs.mkdir(downloadDir, { recursive: true });

  const downloadSession = await page.target().createCDPSession();
  await downloadSession.send("Page.setDownloadBehavior", {
    behavior: "allow",
    downloadPath: downloadDir,
  });

  const existingDownloads = new Set(await fs.readdir(downloadDir));
  const downloadStart = Date.now();

  await triggerDownload();

  const deadline = Date.now() + (options.timeoutMs ?? config.bot.uploadTimeout);
  const pollMs = options.pollMs ?? 200;
  let downloadedPath: string | null = null;

  while (Date.now() < deadline) {
    const entries = await fs.readdir(downloadDir);
    for (const entry of entries) {
      if (existingDownloads.has(entry) || entry.endsWith(".crdownload")) {
        continue;
      }
      const fullPath = path.join(downloadDir, entry);
      const stat = await fs.stat(fullPath).catch(() => null);
      if (stat?.isFile() && stat.mtimeMs >= downloadStart) {
        downloadedPath = fullPath;
        break;
      }
    }
    if (downloadedPath) break;
    await new Promise((resolve) => setTimeout(resolve, pollMs));
  }

  if (!downloadedPath) {
    // await stale(`Download path not found: "${downloadedPath}"`);
    throw new Error(`Download path not found: "${downloadedPath}"`);
  }

  const targetPath = path.isAbsolute(saveAs) ? saveAs : path.resolve(saveAs);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });

  try {
    await fs.rename(downloadedPath!, targetPath);
  } catch (err) {
    const error = err as NodeJS.ErrnoException;
    if (error.code === "EXDEV") {
      await fs.copyFile(downloadedPath!, targetPath);
      await fs.unlink(downloadedPath!);
    } else {
      // await stale(`Error moving path: "${downloadedPath}" to "${targetPath}"`);
      // throw err;
      throw new Error(`Error moving path: "${downloadedPath}" to "${targetPath}"`);
    }
  }

  log("H3", `Saved image to "${targetPath}"`);
  return targetPath;
}

// ————————————————————————————————————————————————————————————————————————————————

export async function typeWithNewlines(
  page: PageWithCursor,
  text: string,
  options: KeyboardTypeOptions,
  description: string,
) {
  log("log", `Typing "${description}"`);
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (i > 0) {
      await page.keyboard.down("Shift");
      await page.keyboard.press("Enter");
      await page.keyboard.up("Shift");
    }
    if (lines[i]) {
      await page.keyboard.type(lines[i], options);
    }
  }
}

// ————————————————————————————————————————————————————————————————————————————————
