const IMGBB_KEY =
  process.env.NEXT_PUBLIC_IMGBB_KEY || "b07b62fb5b3f5203ec96c940be5f16ba";

/** Uploads an image to imgbb and returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if (file.size > 32 * 1024 * 1024) throw new Error("Image must be smaller than 32 MB.");

  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, {
    method: "POST",
    body: form,
  });
  const json = await res.json().catch(() => ({}));
  const url = json?.data?.display_url || json?.data?.url;
  if (!res.ok || !url) throw new Error(json?.error?.message || "Image upload failed.");
  return url;
}
