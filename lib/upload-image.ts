export type CloudinaryUploadResp = {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function signUpload(folder = "rc-members") {
  const res = await fetch("/api/uploads/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
    credentials: "include",
  });
  if (!res.ok) throw new Error(await res.text());
  const json = await res.json();
  return json.data as {
    cloudName: string; apiKey: string; timestamp: number; folder: string; signature: string;
  };
}

export function uploadToCloudinary(
  file: File,
  opts?: { folder?: string; onProgress?: (pct: number) => void; signal?: AbortSignal }
): Promise<CloudinaryUploadResp> {
  return new Promise(async (resolve, reject) => {
    if (!IMAGE_TYPES.includes(file.type)) return reject(new Error("Unsupported image type"));
    if (file.size > 8 * 1024 * 1024) return reject(new Error("Max 8MB"));

    let sig;
    try { sig = await signUpload(opts?.folder); } catch (e) { return reject(e); }

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", String(sig.apiKey));
    form.append("timestamp", String(sig.timestamp));
    form.append("folder", sig.folder);
    form.append("signature", sig.signature);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`);
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable || !opts?.onProgress) return;
      opts.onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(JSON.parse(xhr.responseText));
      else reject(new Error(xhr.responseText));
    };
    xhr.onerror = () => reject(new Error("Network error uploading image"));
    if (opts?.signal) {
      opts.signal.addEventListener("abort", () => {
        xhr.abort();
        reject(new Error("Upload aborted"));
      });
    }
    xhr.send(form);
  });
}
