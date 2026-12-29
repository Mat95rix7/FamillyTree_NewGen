export interface UploadedMedia {
  /** Identifiant fournisseur (ex. fileId ImageKit, clé R2/S3, public_id Cloudinary) */
  key: string;
  url: string;
}

export interface MediaStorage {
  uploadFile(file: File, options?: { folder?: string }): Promise<UploadedMedia>;
  deleteByKey(key?: string | null): Promise<void>;
}