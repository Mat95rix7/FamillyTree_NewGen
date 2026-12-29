import "server-only";
import ImageKit, { toFile } from "@imagekit/nodejs";
import type { MediaStorage, UploadedMedia } from "@/infrastructure/contracts/MediaStorage";

let client: ImageKit | null = null;

function getImageKit(): ImageKit {
  if (client) return client;

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("IMAGEKIT_PRIVATE_KEY est manquante ou vide");
  }

  client = new ImageKit({ privateKey });
  return client;
}

export const imagekitStorage: MediaStorage = {
  async uploadFile(
    file: File,
    options?: { folder?: string }
  ): Promise<UploadedMedia> {
    const imagekit = getImageKit();
    const result = await imagekit.files.upload({
      file: await toFile(Buffer.from(await file.arrayBuffer()), file.name),
      fileName: `${Date.now()}-${file.name}`,
      folder: options?.folder ?? "/users",
    });

    if (!result.url || !result.fileId) {
      throw new Error("Réponse ImageKit incomplète (url ou fileId manquant)");
    }

    return {
      key: result.fileId,
      url: result.url,
    };
  },

  async deleteByKey(key?: string | null): Promise<void> {
    if (!key) return;
    try {
      const imagekit = getImageKit();
      await imagekit.files.delete(key);
    } catch (imageError) {
      console.warn("Erreur lors de la suppression de l'image:", imageError);
    }
  },
};