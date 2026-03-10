import sharp from "sharp";
import config from "../config.json" with { type: "json" };
import { log } from "./aux.js";

export default async function createBridgeImage(
  leftTilePath: string,
  rightTilePath: string,
  outputBridgePath: string,
): Promise<void> {
  log("log", "Create bridge image composition");
  log("dim", `leftTilePath: ${leftTilePath}`);
  log("dim", `rightTilePath: ${rightTilePath}`);
  log("dim", `outputBridgePath: ${outputBridgePath}`);

  try {
    const {
      tileWidth,
      tileHeight,
      leftCropWidth,
      rightCropWidth,
      centerWidth,
    } = config.bridgeImage;

    const leftTile = sharp(leftTilePath);
    const rightTile = sharp(rightTilePath);

    const leftMetadata = await leftTile.metadata();
    const rightMetadata = await rightTile.metadata();

    if (leftMetadata.width === undefined || leftMetadata.height === undefined) {
      throw new Error("Left tile metadata missing dimensions");
    }
    if (
      leftMetadata.width !== tileWidth ||
      leftMetadata.height !== tileHeight
    ) {
      throw new Error(`Left tile must be ${tileWidth}x${tileHeight}`);
    }

    if (rightMetadata.width === undefined || rightMetadata.height === undefined) {
      throw new Error("Right tile metadata missing dimensions");
    }
    if (
      rightMetadata.width !== tileWidth ||
      rightMetadata.height !== tileHeight
    ) {
      throw new Error(`Right tile must be ${tileWidth}x${tileHeight}`);
    }

    const leftCrop = await leftTile
      .extract({
        left: leftMetadata.width - leftCropWidth,
        top: 0,
        width: leftCropWidth,
        height: tileHeight,
      })
      .toBuffer();

    const rightCrop = await rightTile
      .extract({
        left: 0,
        top: 0,
        width: rightCropWidth,
        height: tileHeight,
      })
      .toBuffer();

    const transparentBand = Buffer.from(
      `<svg width="${centerWidth}" height="${tileHeight}"><rect width="100%" height="100%" fill="transparent"/></svg>`,
    );

    await sharp({
      create: {
        width: tileWidth,
        height: tileHeight,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([
        { input: leftCrop, top: 0, left: 0 },
        { input: transparentBand, top: 0, left: leftCropWidth },
        { input: rightCrop, top: 0, left: leftCropWidth + centerWidth },
      ])
      .toFile(outputBridgePath);

    log("H3", "Bridge image generated successfully!");
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    log("error", `Error generating bridge image: ${message}`);
  }
}
