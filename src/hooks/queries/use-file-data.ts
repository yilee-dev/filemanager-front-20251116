import { getFileMetaApi, listFilesApi } from "@/apis/file";
import { QUERY_KEYS } from "@/lib/constants";
import { CursorPageResponse } from "@/types/common";
import { FileDto, FileType } from "@/types/file";
import {
  InfiniteData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

export function useFilesInfinite(params: {
  folderId: number;
  fileType?: FileType;
  size?: number;
}) {
  const { folderId, fileType, size = 20 } = params;

  return useInfiniteQuery<
    CursorPageResponse<FileDto>,
    Error,
    InfiniteData<CursorPageResponse<FileDto>>,
    ReturnType<typeof QUERY_KEYS.files.list>,
    number | null
  >({
    queryKey: QUERY_KEYS.files.list(folderId, fileType),
    queryFn: ({ pageParam = null }) =>
      listFilesApi({
        folderId,
        cursor: pageParam,
        size,
        fileType,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextCursor ? lastPage.nextCursor : null,
  });
}

export function useFileDetailQuery(fileId: number | undefined) {
  return useQuery<FileDto, Error>({
    queryKey: fileId
      ? QUERY_KEYS.files.detail(fileId)
      : ["files", "detail", "null"],
    queryFn: () => {
      if (!fileId) throw new Error("fileId is required");
      return getFileMetaApi(fileId);
    },
    enabled: !!fileId,
  });
}
