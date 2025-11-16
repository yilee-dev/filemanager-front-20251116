export type FileType = "NORMAL" | "INSTALL" | "UNINSTALL";

interface FileArtifactDto {
  id: number;
  platform: string | null;
  processName: string | null;
  installPath: string | null;
  commandLine: string | null;
  checksumSha256: string | null;
  downloadUrl: string | null;
}

interface FileDto {
  id: number;
  folderId: number;
  ownerId: number;
  originalFilename: string;
  storeFilename: string;
  contentType: string | null;
  fileSize: number;
  fileType: FileType;
  version: number;
  uploadedAt: string;
  deleted: boolean;
  artifact: FileArtifactDto | null;
}
