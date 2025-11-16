import {
  CreateFolderRequest,
  FolderDto,
  UpdateFolderRequest,
} from "@/types/folder";
import jwtAxios from "./axios";
import { CursorPageResponse } from "@/types/common";

// GET /api/v1/folders/root
export async function getRootFolder(): Promise<FolderDto> {
  const { data } = await jwtAxios.get<FolderDto>("/folders/root");
  return data;
}

// POST /api/v1/folders
export async function createFolderApi(
  req: CreateFolderRequest,
): Promise<FolderDto> {
  const { data } = await jwtAxios.post<FolderDto>("/folders", req);
  return data;
}

// GET /api/v1/folders/{id}
export async function getFolderById(folderId: number): Promise<FolderDto> {
  const { data } = await jwtAxios.get<FolderDto>(`/folders/${folderId}`);
  return data;
}

// GET /api/v1/folders/{id}/children?cursor=&size=
export async function getFolderChildrenApi(params: {
  folderId: number;
  cursor?: number | null;
  size?: number;
}): Promise<CursorPageResponse<FolderDto>> {
  const { folderId, cursor, size = 20 } = params;

  const { data } = await jwtAxios.get<CursorPageResponse<FolderDto>>(
    `/folders/${folderId}/children`,
    {
      params: {
        cursor: cursor ?? undefined,
        size,
      },
    },
  );

  return data;
}

// PATCH /api/v1/folders/{id}
export async function updateFolderApi(
  folderId: number,
  req: UpdateFolderRequest,
): Promise<FolderDto> {
  const { data } = await jwtAxios.patch<FolderDto>(`/folders/${folderId}`, req);
  return data;
}

// DELETE /api/v1/folders/{id}
export async function deleteFolderApi(folderId: number): Promise<void> {
  await jwtAxios.delete(`/folders/${folderId}`);
}
