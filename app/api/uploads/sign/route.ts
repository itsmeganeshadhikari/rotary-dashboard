import { v2 as cloudinary } from "cloudinary";
import { problem, ok } from "../../_lib/http";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export async function POST(req: Request) {
  try {
    const { folder = "rc-members" } = await req.json?.() ?? {};
    const timestamp = Math.floor(Date.now() / 1000);

    const params = { timestamp, folder };
    const signature = cloudinary.utils.api_sign_request(
      params,
      process.env.CLOUDINARY_API_SECRET!
    );

    return ok({
      cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
      apiKey: process.env.CLOUDINARY_API_KEY!,
      timestamp,
      folder,
      signature,
    });
  } catch (e: any) {
    return problem(500, "Upload signature failed", e?.message);
  }
}
