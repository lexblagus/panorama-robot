import config from "../config.json" with { type: "json" };
import {
  getFilename as createGetFilename,
  getPromptBlocks,
  log,
  readFile,
  saveAs as createSaveAs,
  uploadR1 as createUploadR1,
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

  const samples = config.jobs.samples;

  const jobs: Job[] = [];

  // ————————————————————————————————————————————————————————————————————————————————

  const getFilename = createGetFilename(
    config.jobs.generationPrefix,
    config.jobs.imageSuffix,
    config.jobs.initialFileIndex,
  );
  const saveAs = createSaveAs(
    config.jobs.absolutePathPrefix,
    config.jobs.generatedFolder,
  );
  const uploadR1 = createUploadR1(
    config.jobs.absolutePathPrefix,
    config.jobs.refsR1Folder,
    config.jobs.imageSuffix,
    config.jobs.R1,
  );
  
  const getPromptFilename = (fileInterfix: string) =>
    [
      config.jobs.absolutePathPrefix,
      config.jobs.promptsFolder,
      [fileInterfix, config.jobs.mdSuffix].join(""),
    ].join("/");

  // ————————————————————————————————————————————————————————————————————————————————

  const base: Job = {
    name: "Untitled",
    // active: false,
    model: "Thinking",
    generateImage: true,
    uploads: [],
    prompt: "This is a work in progress. Please don't do anything.",
    saveAs: saveAs(getFilename("base")),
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

  const masterFile = getFilename("master");

  // Master
  const master = {
    ...base,
    name: "master",
    active: true,
    prompt: prompts.master,
    saveAs: saveAs(masterFile),
  };
  jobs.push(master);

  // ————————————————————————————————————————————————————————————————————————————————

  for (let sample = 0; sample < samples; sample++) {

    // 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰
    // Filenames and absolute paths

    // Order matters because `getFilename` is deterministic for `config.jobs.initialFileIndex`
    const tile1File = getFilename("tile1");
    const tile2File = getFilename("tile2");
    const tile3File = getFilename("tile3");
    const tile4File = getFilename("tile4");
    const tile5File = getFilename("tile5");
    const tile6File = getFilename("tile6");
    const tile7File = getFilename("tile7");
    const tile8File = getFilename("tile8");
    const tile9File = getFilename("tile9");

    const tile2BridgeFile = getFilename("bridge-1-3");
    const tile4BridgeFile = getFilename("bridge-3-5");
    const tile6BridgeFile = getFilename("bridge-5-7");
    const tile8BridgeFile = getFilename("bridge-7-9");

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
      name: `Tile 5 sample ${sample + 1}`,
      active: true,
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
      name: `Tile 1 sample ${sample + 1}`,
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
      name: `Tile 9 sample ${sample + 1}`,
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
      name: `Tile 3 sample ${sample + 1}`,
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
      name: `Tile 7 sample ${sample + 1}`,
      active: true,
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
      name: `Tile 8 sample ${sample + 1}`,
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
      name: `Tile 2 sample ${sample + 1}`,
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
      name: `Tile 6 sample ${sample + 1}`,
      active: true,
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

    jobs.push(...[tile8, tile2, tile6]);
  }

  // ————————————————————————————————————————————————————————————————————————————————

  return jobs;
};

// ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
