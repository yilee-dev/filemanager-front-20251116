interface CursorPageResponse<T> {
  items: T[];
  nextCursor: number | null;
  hasNextCursor: boolean;
  size: number;
}

export type UseMutationCallback = {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  onMutate?: () => void;
  onSettled?: () => void;
};
