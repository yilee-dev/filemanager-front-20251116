import {
  getFolderById,
  getFolderChildrenApi,
  getRootFolder,
} from "@/apis/folder";
import { QUERY_KEYS } from "@/lib/constants";
import { CursorPageResponse } from "@/types/common";
import { FolderDto } from "@/types/folder";
import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

export function useRootFolderQuery() {
  return useQuery<FolderDto>({
    queryKey: QUERY_KEYS.folders.root,
    queryFn: () => getRootFolder(),
  });
}

export function useFolderDetailQuery(folderId: number | undefined) {
  return useQuery<FolderDto>({
    queryKey: folderId
      ? QUERY_KEYS.folders.detail(folderId)
      : ["folders", "detail", "null"],
    queryFn: () => {
      if (!folderId) throw new Error("folderId is required");
      return getFolderById(folderId);
    },
    enabled: !!folderId,
  });
}

export function useFolderChildrenInfinite(
  folderId: number | undefined,
  pageSize = 20,
) {
  return useInfiniteQuery<
    CursorPageResponse<FolderDto>,
    Error,
    InfiniteData<CursorPageResponse<FolderDto>>,
    QueryKey,
    number | null
  >({
    queryKey: ["folders", "children", folderId ?? "none"],

    queryFn: async ({ pageParam = null }) => {
      if (!folderId) {
        throw new Error("folderId is required");
      }

      return getFolderChildrenApi({
        folderId,
        cursor: pageParam,
        size: pageSize,
      });
    },

    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextCursor ? lastPage.nextCursor : null,

    enabled: typeof folderId === "number",
  });
}
