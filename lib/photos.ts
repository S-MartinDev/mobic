export const MAX_IMAGES = 4;
export const MAX_PHOTO_CHARS = 900_000;

/** Process one file at a time on mobile. Canvas flattens transparency and strips EXIF. */
export async function compressImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    for (const [side, quality] of [[1600,.84],[1440,.75],[1280,.67],[1024,.58]]) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const out = canvas.toDataURL("image/jpeg", quality);
      if (out.startsWith("data:image/jpeg;base64,") && out.length <= MAX_PHOTO_CHARS) return out;
    }
    throw new Error("Image too large");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Only accept the app's bounded JPEG data URLs. */
export function photoParts(value: unknown) {
  if (!Array.isArray(value) || value.length > MAX_IMAGES) return null;
  const parts = [];
  for (const photo of value) {
    if (typeof photo !== "string" || photo.length > MAX_PHOTO_CHARS ||
      !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(photo)) return null;
    const data = photo.split(",")[1];
    if (data.length % 4 || Buffer.from(data, "base64").subarray(-2).toString("hex") !== "ffd9") return null;
    parts.push({ inlineData: { mimeType: "image/jpeg", data } });
  }
  return parts;
}
