// src/api/fileApi.ts
import { FileDto, FileType } from "@/types/file";
import jwtAxios from "./axios";
import { CursorPageResponse } from "@/types/common";

export interface ListFilesParams {
  folderId: number;
  cursor?: number | null;
  size?: number;
  fileType?: FileType;
}

// GET /api/v1/folders/{folderId}/files
export async function listFilesApi(
  params: ListFilesParams,
): Promise<CursorPageResponse<FileDto>> {
  const { folderId, cursor, size = 20, fileType } = params;

  const { data } = await jwtAxios.get<CursorPageResponse<FileDto>>(
    `/folders/${folderId}/files`,
    {
      params: {
        cursor: cursor ?? undefined,
        size,
        fileType,
      },
    },
  );

  return data;
}

// GET /api/v1/files/{fileId}
export async function getFileMetaApi(fileId: number): Promise<FileDto> {
  const { data } = await jwtAxios.get<FileDto>(`/files/${fileId}`);
  return data;
}

// 파일 다운로드 URL (실제 다운로드는 a 태그 / window.open 으로)
export function getFileDownloadUrl(fileId: number): string {
  return `/api/v1/files/${fileId}/download`;
}

// INSTALL 스크립트 단일 URL
export function getInstallScriptUrl(fileId: number): string {
  return `/api/v1/files/${fileId}/install-script`;
}

// POST /api/v1/folders/{id}/files (업로드)
export interface UploadFileParams {
  folderId: number;
  file: File;
  fileType?: FileType; // NORMAL / INSTALL / UNINSTALL
  platform?: string;
  processName?: string;
  installPath?: string;
  commandLine?: string;
}

export async function uploadFileApi(
  params: UploadFileParams,
): Promise<FileDto> {
  const {
    folderId,
    file,
    fileType,
    platform,
    processName,
    installPath,
    commandLine,
  } = params;

  const formData = new FormData();
  formData.append("file", file);
  if (fileType) formData.append("fileType", fileType);
  if (platform) formData.append("platform", platform);
  if (processName) formData.append("processName", processName);
  if (installPath) formData.append("installPath", installPath);
  if (commandLine) formData.append("commandLine", commandLine);

  const { data } = await jwtAxios.post<FileDto>(
    `/folders/${folderId}/files`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return data;
}

// DELETE /api/v1/files/{fileId}
export async function deleteFileApi(fileId: number): Promise<void> {
  await jwtAxios.delete(`/files/${fileId}`);
}

// POST /api/v1/files/install-script/batch
export interface BatchInstallScriptRequest {
  fileIds: number[];
}

export async function downloadBatchInstallScriptApi(
  req: BatchInstallScriptRequest,
): Promise<Blob> {
  const { data } = await jwtAxios.post("/files/install-script/batch", req, {
    responseType: "blob",
  });
  return data;
}

// 🔹 단건 설치 스크립트 다운로드 (GET /api/v1/files/{id}/install-script)
export async function downloadInstallScript(fileId: number) {
  const res = await jwtAxios.get(`/files/${fileId}/install-script`, {
    responseType: "blob",
  });

  const blob = new Blob([res.data], {
    type: res.headers["content-type"] ?? "text/plain",
  });

  let filename = "install.bat";
  const disposition = res.headers["content-disposition"];
  if (disposition && typeof disposition === "string") {
    const match = disposition.match(/filename="(.+?)"/i);
    if (match) filename = decodeURIComponent(match[1]);
  }

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function downloadFileBinary(
  fileId: number,
  suggestedFilename?: string,
) {
  const res = await jwtAxios.get(`/files/${fileId}/download`, {
    responseType: "blob",
  });

  const blob = new Blob([res.data], {
    type: res.headers["content-type"] ?? "application/octet-stream",
  });

  // 1순위: 서버가 보내준 Content-Disposition
  // 2순위: 컴포넌트에서 넘겨준 suggestedFilename
  // 3순위: fallback
  let filename = suggestedFilename || "download.bin";

  const disposition = res.headers["content-disposition"];
  if (disposition && typeof disposition === "string") {
    const match = disposition.match(/filename="(.+?)"/i);
    if (match) {
      filename = decodeURIComponent(match[1]);
    }
  }

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename; // 👈 여기서 exe 이름 그대로 씀
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
