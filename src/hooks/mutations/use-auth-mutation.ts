import { signIn, signOut, signUp } from "@/apis/auth";
import { useAuthActions } from "@/store/auth-store";
import { UseMutationCallback } from "@/types/common";
import { useMutation } from "@tanstack/react-query";

export function useSignUpMutation(callbacks?: UseMutationCallback) {
  const actions = useAuthActions();
  return useMutation({
    mutationFn: (req: SignUpRequest) => signUp(req),
    onSuccess: (data) => {
      actions.setSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        memberDto: data.memberDto,
      });
    },
    onError: (error) => {
      if (callbacks?.onError) callbacks.onError(error);
    },
  });
}

export function useSignInMutation(callbacks?: UseMutationCallback) {
  const actions = useAuthActions();

  return useMutation<SignInResponse, Error, SignInRequest>({
    mutationFn: (req) => signIn(req),
    onSuccess: (data) => {
      actions.setSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        memberDto: data.memberDto,
      });
    },
    onError: (error) => {
      if (callbacks?.onError) callbacks.onError(error);
    },
  });
}

export function useSignOutMutation(callbacks?: UseMutationCallback) {
  const actions = useAuthActions();

  return useMutation({
    mutationFn: () => signOut(),
    onSuccess: () => {
      actions.removeSession();
    },
  });
}
