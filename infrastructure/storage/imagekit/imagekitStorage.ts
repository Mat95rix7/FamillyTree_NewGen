import "server-only";
import ImageKit, { toFile } from "@imagekit/nodejs";
import type { MediaStorage, UploadedMedia } from "@/infrastructure/contracts/MediaStorage";

const imagekit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
});

export const imagekitStorage: MediaStorage = {
  async uploadFile(file: File, options?: { folder?: string }): Promise<UploadedMedia> {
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
      await imagekit.files.delete(key);
    } catch (imageError) {
      console.warn("Erreur lors de la suppression de l'image:", imageError);
    }
  },
};