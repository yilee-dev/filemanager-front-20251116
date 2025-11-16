import { FileType } from "@/types/file";

export const QUERY_KEYS = {
  folders: {
    root: ["folders", "root"] as const,
    detail: (id: number) => ["folders", "detail", id] as const,
    // children 키는 이렇게만 쓰고
    children: (id: number) => ["folders", "children", id] as const,
  },
  files: {
    list: (folderId: number, fileType?: FileType) =>
      ["files", "folder", folderId, fileType ?? "ALL"] as const,
    detail: (fileId: number) => ["files", "detail", fileId] as const,
  },
};
