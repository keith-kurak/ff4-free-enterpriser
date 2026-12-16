import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { extractTextFromImage, isSupported } from "expo-text-extractor";

import { findFlagsInText, ScanMatch } from "@/lib/fe/scan";

/** On-device text recognition (Apple Vision / ML Kit). Not on web. */
export const canScanFlags = isSupported;

export type PhotoSource = "camera" | "library";

export type ScanPhotoResult =
  | { status: "canceled" }
  | { status: "denied" }
  | { status: "notFound"; lines: string[] }
  | { status: "found"; match: ScanMatch };

// Big enough for small console text, small enough for fast recognition.
const MAX_WIDTH = 2400;

async function pickPhoto(source: PhotoSource) {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    quality: 1,
  };
  if (source === "library") {
    return ImagePicker.launchImageLibraryAsync(options);
  }
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return null;
  return ImagePicker.launchCameraAsync(options);
}

/**
 * Take or choose a photo of the game screen and find the flags in it.
 */
export async function scanFlagsFromPhoto(
  source: PhotoSource,
): Promise<ScanPhotoResult> {
  const picked = await pickPhoto(source);
  if (!picked) return { status: "denied" };
  if (picked.canceled) return { status: "canceled" };
  const asset = picked.assets[0];

  // Vision reads raw pixels and ignores EXIF orientation. The manipulator
  // draws the photo upright, and the resize keeps recognition fast.
  const context = ImageManipulator.manipulate(asset.uri);
  if (asset.width > MAX_WIDTH) context.resize({ width: MAX_WIDTH });
  const image = await context.renderAsync();
  const upright = await image.saveAsync({ format: SaveFormat.JPEG });

  const lines = await extractTextFromImage(upright.uri);
  const match = findFlagsInText(lines);
  return match ? { status: "found", match } : { status: "notFound", lines };
}
