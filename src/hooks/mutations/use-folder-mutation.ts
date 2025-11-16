import {
  createFolderApi,
  deleteFolderApi,
  updateFolderApi,
} from "@/apis/folder";
import { QUERY_KEYS } from "@/lib/constants";
import { UseMutationCallback } from "@/types/common";
import {
  CreateFolderRequest,
  FolderDto,
  UpdateFolderRequest,
} from "@/types/folder";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateFolderMutation(callbacks?: UseMutationCallback) {
  const qc = useQueryClient();

  return useMutation<FolderDto, Error, CreateFolderRequest>({
    mutationFn: (req) => createFolderApi(req),
    onSuccess: (data, vars) => {
      if (vars.parentId === null) {
        qc.invalidateQueries({ queryKey: QUERY_KEYS.folders.root });
      } else {
        qc.invalidateQueries({
          queryKey: QUERY_KEYS.folders.children(vars.parentId!),
        });
      }
    },
  });
}

export function useUpdateFolderMutation(
  folderId: number,
  callbacks?: UseMutationCallback,
) {
  const qc = useQueryClient();

  return useMutation<FolderDto, Error, UpdateFolderRequest>({
    mutationFn: (req) => updateFolderApi(folderId, req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.folders.detail(folderId) });
    },
  });
}

export function useDeleteFolderMutation(
  folderId: number,
  calbacks?: UseMutationCallback,
) {
  const qc = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: () => deleteFolderApi(folderId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.folders.root });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.folders.children(folderId) });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.folders.detail(folderId) });
    },
  });
}
