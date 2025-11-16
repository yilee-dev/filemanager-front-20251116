import {
  BatchInstallScriptRequest,
  deleteFileApi,
  downloadBatchInstallScriptApi,
  uploadFileApi,
  UploadFileParams,
} from "@/apis/file";
import { QUERY_KEYS } from "@/lib/constants";
import { UseMutationCallback } from "@/types/common";
import { FileDto } from "@/types/file";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUploadFileMutation(callbacks?: UseMutationCallback) {
  const qc = useQueryClient();

  return useMutation<FileDto, Error, UploadFileParams>({
    mutationFn: (params) => uploadFileApi(params),
    onSuccess: (data) => {
      qc.invalidateQueries({
        queryKey: QUERY_KEYS.files.list(data.folderId, undefined),
      });
    },
  });
}

export function useDeleteFileMutation(parentFolderId?: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: number) => deleteFileApi(fileId),
    onSuccess: () => {
      // 해당 폴더 파일 리스트 캐시 무효화
      if (parentFolderId != null) {
        queryClient.invalidateQueries({
          queryKey: ["files", "folder", parentFolderId],
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ["files"] });
      }
    },
  });
}

// 배치 설치 스크립트 다운로드 (blob 반환)
// 컴포넌트에서 blob → URL.createObjectURL 로 처리
export function useBatchInstallScriptMutation(callbacks?: UseMutationCallback) {
  return useMutation<Blob, Error, BatchInstallScriptRequest>({
    mutationFn: (req) => downloadBatchInstallScriptApi(req),
  });
}
