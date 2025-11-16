type FolderScope = "PRIVATE" | "SHARED";

interface FolderDto {
  id: number;
  parentId: number | null;
  ownerId: number;
  name: string;
  scope: FolderScope;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
  deleted: boolean;
  directFileCount: number;
  directFolderCount: number;
}

export interface CreateFolderRequest {
  name: string;
  parentId: number | null;
  scope?: FolderScope; // null이면 백엔드에서 SHARED 기본값 처리
}

export interface UpdateFolderRequest {
  name?: string;
  scope?: FolderScope;
  parentId?: number | null; // 폴더 이동 가능성 대비
}
