export const fmt = (n) => `${Number(n).toLocaleString("fr-DZ")} DA`;

// Asks Cloudinary for a small, modern-format (WebP/AVIF) version of an image
export const optimize = (url, w = 600) =>
  url && url.includes("res.cloudinary.com")
    ? url.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`)
    : url;

// Shrinks a photo in the browser before upload (admin)
export async function compressImage(file, maxSize = 1400, quality = 0.82) {
  if (!file.type.startsWith("image/")) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((res) =>
    canvas.toBlob(res, "image/jpeg", quality),
  );
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", {
    type: "image/jpeg",
  });
}
