import { writeFileSync } from "node:fs";
import path from "node:path";
import config from "../config.json" with { type: "json" };
import {
  getPromptBlocks,
  log,
  readFile,
  getFilename,
  saveAs as createSaveAs,
  uploadR1 as createUploadR1,
  resolveConfigPathPrefix,
} from "./aux.js";
import createBridgeImage from "./generate-bridge.js";

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

export type Job = {
  name: string;
  active: boolean;
  prompt: string;
  generateImage?: boolean;
  uploads?: string[];
  saveAs?: string;
  model?: string;
  onBeforeJob?: (job: Job) => Promise<void>;
  onAfterJob?: (job: Job) => Promise<void>;
};

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

export default (): Job[] => {
  // ————————————————————————————————————————————————————————————————————————————————

  const jobsRoot = resolveConfigPathPrefix(config.jobs.absolutePathPrefix);

  const variations = config.jobs.variations;
  const samples = config.jobs.variations;
  const jobs: Job[] = [];

  // ————————————————————————————————————————————————————————————————————————————————

  const getImageFilename = getFilename(
    config.jobs.generationPrefix,
    config.jobs.imageSuffix,
    config.jobs.initialFileIndex,
  );

  const getJsonFilename = getFilename(
    config.jobs.generationPrefix,
    config.jobs.jsonSuffix,
    config.jobs.initialFileIndex,
  )

  const saveAs = createSaveAs(jobsRoot, config.jobs.generatedFolder);

  const uploadR1 = createUploadR1(
    jobsRoot,
    config.jobs.refsR1Folder,
    config.jobs.imageSuffix,
    config.jobs.R1,
  );

  const getPromptFilename = (fileInterfix: string) =>
    path.join(
      jobsRoot,
      config.jobs.promptsFolder,
      `${fileInterfix}${config.jobs.mdSuffix}`,
    );

  // ————————————————————————————————————————————————————————————————————————————————

  const jobFilename = saveAs(getJsonFilename("00-job", 0));

  const base: Job = {
    name: "Untitled",
    active: true,
    model: "Thinking",
    generateImage: true,
    uploads: [],
    prompt: "This is a work in progress. Please don't do anything.",
    // saveAs: saveAs(getFilename("base")),
  };

  // ————————————————————————————————————————————————————————————————————————————————

  const prompts = {
    master: getPromptBlocks(readFile(getPromptFilename("master"))).join("\n\n"),
    tile1: getPromptBlocks(readFile(getPromptFilename("tile-01"))).join("\n\n"),
    tile2: getPromptBlocks(readFile(getPromptFilename("tile-02"))).join("\n\n"),
    tile3: getPromptBlocks(readFile(getPromptFilename("tile-03"))).join("\n\n"),
    tile4: getPromptBlocks(readFile(getPromptFilename("tile-04"))).join("\n\n"),
    tile5: getPromptBlocks(readFile(getPromptFilename("tile-05")))
      .slice(0, 2) // ignore last block
      .join("\n\n"),
    tile6: getPromptBlocks(readFile(getPromptFilename("tile-06"))).join("\n\n"),
    tile7: getPromptBlocks(readFile(getPromptFilename("tile-07"))).join("\n\n"),
    tile8: getPromptBlocks(readFile(getPromptFilename("tile-08"))).join("\n\n"),
    tile9: getPromptBlocks(readFile(getPromptFilename("tile-09"))).join("\n\n"),
  };

  // ————————————————————————————————————————————————————————————————————————————————

  for (let sample = 1; sample <= samples; sample++) {
    // Samples are for unique sets (different masters)

    // ◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡
  
    const masterFile = getImageFilename("master", sample);
  
    // Master
    const master = {
      ...base,
      name: `Master sample ${sample}`,
      // active: true,
      prompt: prompts.master,
      saveAs: saveAs(masterFile),
    };
    jobs.push(master);
  
    // ◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡
  
    for (let variation = 1; variation <= variations; variation++) {
      // Variations of parent master (different tile-5s)
  
      // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
      // Filenames and absolute paths
  
      // Order of `getImageFilename` matters because `getFilename` is deterministic for `config.jobs.initialFileIndex`

      const tile2BridgeFile = getImageFilename("bridge-2", sample, variation);
      const tile4BridgeFile = getImageFilename("bridge-4", sample, variation);
      const tile6BridgeFile = getImageFilename("bridge-6", sample, variation);
      const tile8BridgeFile = getImageFilename("bridge-8", sample, variation);
  
      const tile1File = getImageFilename("tile1", sample, variation);
      const tile2File = getImageFilename("tile2", sample, variation);
      const tile3File = getImageFilename("tile3", sample, variation);
      const tile4File = getImageFilename("tile4", sample, variation);
      const tile5File = getImageFilename("tile5", sample, variation);
      const tile6File = getImageFilename("tile6", sample, variation);
      const tile7File = getImageFilename("tile7", sample, variation);
      const tile8File = getImageFilename("tile8", sample, variation);
      const tile9File = getImageFilename("tile9", sample, variation);

      const absTile1File = saveAs(tile1File);
      const absTile2File = saveAs(tile2File);
      const absTile3File = saveAs(tile3File);
      const absTile4File = saveAs(tile4File);
      const absTile5File = saveAs(tile5File);
      const absTile6File = saveAs(tile6File);
      const absTile7File = saveAs(tile7File);
      const absTile8File = saveAs(tile8File);
      const absTile9File = saveAs(tile9File);
  
      const absTile2BridgeFile = saveAs(tile2BridgeFile);
      const absTile4BridgeFile = saveAs(tile4BridgeFile);
      const absTile6BridgeFile = saveAs(tile6BridgeFile);
      const absTile8BridgeFile = saveAs(tile8BridgeFile);
  
      // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
      // Primary tiles
  
      const tile5 = {
        ...base,
        name: `Tile 5 sample ${sample} variation ${variation}`,
        // active: true,
        prompt: prompts.tile5
          .replace("tile5-r1.png", config.jobs.R1.tile5 + config.jobs.imageSuffix)
          .replace("master.png", masterFile)
          // .replace("master.png", config.jobs.notProvided)
          .replace("tile4-6-bridge.png", config.jobs.notProvided),
        saveAs: absTile5File,
        uploads: [uploadR1("tile5"), master.saveAs],
      };
  
      const tile1 = {
        ...base,
        name: `Tile 1 sample ${sample} variation ${variation}`,
        // active: true,
        prompt: prompts.tile1
          .replace("tile1-r1.png", config.jobs.R1.tile1 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile2-left-edge.png", config.jobs.notProvided),
        saveAs: absTile1File,
        uploads: [uploadR1("tile1"), tile5.saveAs],
      };
  
      const tile9 = {
        ...base,
        name: `Tile 9 sample ${sample} variation ${variation}`,
        // active: true,
        prompt: prompts.tile9
          .replace("tile9-r1.png", config.jobs.R1.tile9 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile8-right-edge.png", config.jobs.notProvided),
        saveAs: absTile9File,
        uploads: [uploadR1("tile9"), tile5.saveAs],
      };
  
      jobs.push(...[tile5, tile1, tile9]);
  
      // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
      // Secondary tiles
  
      const tile3 = {
        ...base,
        name: `Tile 3 sample ${sample} variation ${variation}`,
        // active: true,
        prompt: prompts.tile3
          .replace("tile3-r1.png", config.jobs.R1.tile3 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile2-4-bridge.png", config.jobs.notProvided),
        saveAs: absTile3File,
        uploads: [uploadR1("tile3"), tile5.saveAs],
      };
  
      const tile7 = {
        ...base,
        name: `Tile 7 sample ${sample} variation ${variation}`,
        // active: true,
        prompt: prompts.tile7
          .replace("tile7-r1.png", config.jobs.R1.tile7 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile6-8-bridge.png", config.jobs.notProvided),
        saveAs: absTile7File,
        uploads: [uploadR1("tile7"), tile5.saveAs],
      };
  
      jobs.push(...[tile3, tile7]);
  
      // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
      // Tertiary tiles
  
      const tile8 = {
        ...base,
        name: `Tile 8 sample ${sample} variation ${variation}`,
        // active: true,
        onBeforeJob: async () => {
          await createBridgeImage(absTile7File, absTile9File, absTile8BridgeFile);
        },
        prompt: prompts.tile8
          .replace("tile8-r1.png", config.jobs.R1.tile6 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile7-9-bridge.png", tile8BridgeFile),
        saveAs: absTile8File,
        uploads: [uploadR1("tile8"), tile5.saveAs, absTile8BridgeFile],
      };
  
      const tile2 = {
        ...base,
        name: `Tile 2 sample ${sample} variation ${variation}`,
        // active: true,
        onBeforeJob: async () => {
          await createBridgeImage(absTile1File, absTile3File, absTile2BridgeFile);
        },
        prompt: prompts.tile2
          .replace("tile2-r1.png", config.jobs.R1.tile2 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile1-3-bridge.png", tile8BridgeFile),
        saveAs: absTile2File,
        uploads: [uploadR1("tile2"), tile5.saveAs, absTile2BridgeFile],
      };
  
      const tile6 = {
        ...base,
        name: `Tile 6 sample ${sample} variation ${variation}`,
        // active: true,
        onBeforeJob: async () => {
          await createBridgeImage(absTile5File, absTile7File, absTile6BridgeFile);
        },
        prompt: prompts.tile6
          .replace("tile6-r1.png", config.jobs.R1.tile6 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile5-7-bridge.png", tile6BridgeFile),
        saveAs: absTile6File,
        uploads: [uploadR1("tile6"), tile5.saveAs, absTile6BridgeFile],
      };
  
      const tile4 = {
        ...base,
        name: `Tile 4 sample ${sample} variation ${variation}`,
        // active: true,
        onBeforeJob: async () => {
          await createBridgeImage(absTile3File, absTile5File, absTile4BridgeFile);
        },
        prompt: prompts.tile4
          .replace("tile4-r1.png", config.jobs.R1.tile4 + config.jobs.imageSuffix)
          .replace("tile5ruler.png", tile5File)
          .replace("tile3-5-bridge.png", tile4BridgeFile),
        saveAs: absTile4File,
        uploads: [uploadR1("tile4"), tile5.saveAs, absTile4BridgeFile],
      };
  
      // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
      
      jobs.push(...[tile8, tile2, tile6, tile4]);
      
      // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
    }
  
    // ◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡◠◡
  }

  // ————————————————————————————————————————————————————————————————————————————————

  // Save job file
  log('dim', `Job filename: '${jobFilename}'`)
  writeFileSync(jobFilename, JSON.stringify(jobs, null, 2), "utf8");

  // ————————————————————————————————————————————————————————————————————————————————

  return jobs;
};

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
