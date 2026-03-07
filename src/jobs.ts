import { getPromptBlocks, log, readFile } from "./aux.js";

export type Job = {
  name: string;
  active: boolean;
  prompt: string;
  generateImage?: boolean;
  uploads?: string[];
  saveAs?: string;
  model?: string;
};

export default (): Job[] => {
  const absolutePathPrefix =
    "/Users/blagus/Gallery/Photos/Panorama/05 Global Megacity Panorama/repo";
  const refsR1Folder = "refs/R1";
  const generatedFolder = "outputs/generated";
  const promptsFolder = "prompts";
  const generationPrefix = "009";
  const imageSuffix = ".png";
  const mdSuffix = ".md";
  const notProvided = "(not provided)";
  const wip = "This is a work in progress. Please don't do anything.";

  const passes = 2;
  let fileIndex = 93; // <!> IMPORTANT: so you do not overwrite previous images

  const base: Job = {
    name: "Untitled",
    active: true,
    model: "Thinking",
    generateImage: true,
    uploads: [],
    prompt: wip,
    saveAs: "outputs/generated/009-16-tile5.png",
  };

  const R1 = {
    tile1: "128-tile1",
    tile2: "129-tiles2to4",
    tile3: "129-tiles2to4",
    tile4: "129-tiles2to4",
    tile5: "130-tile5",
    tile6: "131-tiles6to8",
    tile7: "138-tile7-tarmak",
    tile8: "131-tiles6to8",
    tile9: "132-tile9",
  };

  const getPromptFilename = (fileInterfix: string) =>
    [absolutePathPrefix, promptsFolder, [fileInterfix, mdSuffix].join("")].join(
      "/",
    );

  const prompts = {
    master: getPromptBlocks(readFile(getPromptFilename("master"))).join("\n\n"),
    tile1: getPromptBlocks(readFile(getPromptFilename("tile-01"))).join("\n\n"),
    tile3: getPromptBlocks(readFile(getPromptFilename("tile-03"))).join("\n\n"),
    tile5: getPromptBlocks(readFile(getPromptFilename("tile-05")))
      .slice(0, 2) // ignore last block
      .join("\n\n"),
    tile7: getPromptBlocks(readFile(getPromptFilename("tile-07"))).join("\n\n"),
    tile9: getPromptBlocks(readFile(getPromptFilename("tile-09"))).join("\n\n"),
  };

  const getFilename = (interfix: string) => {
    const filename = [
      generationPrefix,
      "-",
      fileIndex,
      "-",
      interfix,
      imageSuffix,
    ].join("");
    fileIndex++;
    return filename;
  };

  const saveAs = (filename: string) =>
    [absolutePathPrefix, generatedFolder, filename].join("/");

  const uploadR1 = (tile: keyof typeof R1) =>
    [absolutePathPrefix, refsR1Folder, R1[tile] + imageSuffix].join("/");

  const jobs: Job[] = [];

  const masterFile = getFilename("master");

  // Master
  const master = {
    ...base,
    name: "master",
    // active: false,
    prompt: prompts.master,
    saveAs: saveAs(masterFile),
  };
  jobs.push(master);

  for (let pass = 0; pass < passes; pass++) {
    // for getFilename order matters for the mutable index
    const tile1File = getFilename("tile1");
    const tile3File = getFilename("tile3");
    const tile5File = getFilename("tile5");
    const tile7File = getFilename("tile7");
    const tile9File = getFilename("tile9");

    // Tiles

    const tile5 = {
      ...base,
      name: `Tile 5 pass ${pass + 1}`,
      prompt: prompts.tile5
        .replace("tile5-r1.png", R1.tile5 + imageSuffix)
        .replace("master.png", masterFile)
        // .replace("master.png", notProvided)
        .replace("tile4-6-bridge.png", notProvided),
      saveAs: saveAs(tile5File),
      uploads: [uploadR1("tile5"), master.saveAs],
    };

    const tile1 = {
      ...base,
      name: `Tile 1 pass ${pass + 1}`,
      // active: false,
      prompt: prompts.tile1
        .replace("tile1-r1.png", R1.tile1 + imageSuffix)
        .replace("tile5ruler.png", tile5File)
        .replace("tile2-left-edge.png", notProvided),
      saveAs: saveAs(tile1File),
      uploads: [uploadR1("tile1"), tile5.saveAs],
    };

    const tile3 = {
      ...base,
      name: `Tile 3 pass ${pass + 1}`,
      prompt: prompts.tile3
        .replace("tile3-r1.png", R1.tile3 + imageSuffix)
        .replace("tile5ruler.png", tile5File)
        .replace("tile2-4-bridge.png", notProvided),
      saveAs: saveAs(tile3File),
      uploads: [uploadR1("tile3"), tile5.saveAs],
    };

    const tile7 = {
      ...base,
      name: `Tile 7 pass ${pass + 1}`,
      // active: false,
      prompt: prompts.tile7
        .replace("tile7-r1.png", R1.tile7 + imageSuffix)
        .replace("tile5ruler.png", tile5File)
        .replace("tile6-8-bridge.png", notProvided),
      saveAs: saveAs(tile7File),
      uploads: [uploadR1("tile7"), tile5.saveAs],
    };

    const tile9 = {
      ...base,
      name: `Tile 9 pass ${pass + 1}`,
      // active: false,
      prompt: prompts.tile9
        .replace("tile9-r1.png", R1.tile9 + imageSuffix)
        .replace("tile5ruler.png", tile5File)
        .replace("tile8-right-edge.png", notProvided),
      saveAs: saveAs(tile9File),
      uploads: [uploadR1("tile9"), tile5.saveAs],
    };

    jobs.push(...[tile5, tile1, tile3, tile7, tile9]);
  }

  return jobs;
};
