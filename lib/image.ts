"use client";

/**
 * Resize an image File to a centered square JPEG at the given edge length.
 * Re-encoding through a canvas strips EXIF (including orientation metadata),
 * so we honour orientation via createImageBitmap where supported.
 */
async function toSquareJpeg(file: File, edge: number, quality: number): Promise<string> {
  const bitmap = await loadBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unsupported");

  // Cover-fit: crop to the centered square, then scale to `edge`.
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, edge, edge);
  if ("close" in bitmap && typeof (bitmap as ImageBitmap).close === "function") {
    (bitmap as ImageBitmap).close();
  }
  return canvas.toDataURL("image/jpeg", quality);
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
    } catch {
      /* fall through to <img> */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("Image decode failed"));
      img.src = url;
    });
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
}

export interface ResizedImage {
  full: string; // 1024px square JPEG data URL
  thumb: string; // 256px square JPEG data URL
}

/** Produce the 1024px and 256px square derivatives the API expects. */
export async function resizeForUpload(file: File): Promise<ResizedImage> {
  const [full, thumb] = await Promise.all([
    toSquareJpeg(file, 1024, 0.82),
    toSquareJpeg(file, 256, 0.8),
  ]);
  return { full, thumb };
}
