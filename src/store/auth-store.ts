import { create } from "zustand";
import { combine, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

export interface AuthState {
  accessToken: string;
  refreshToken: string;
  memberDto: MemberDto | null;
}

export interface SessionPayload {
  accessToken: string;
  refreshToken: string;
  memberDto: MemberDto;
}

export const initialState: AuthState = {
  accessToken: "",
  refreshToken: "",
  memberDto: null,
};

export const useAuthStore = create(
  persist(
    immer(
      combine(initialState, (set, _) => ({
        actions: {
          setSession: ({
            accessToken,
            refreshToken,
            memberDto,
          }: SessionPayload) => {
            set({
              accessToken,
              refreshToken,
              memberDto,
            });
          },
          removeSession: () => {
            set({
              ...initialState,
            });
          },
        },
      })),
    ),
    {
      name: "authStore",
      partialize: (store) => ({
        accessToken: store.accessToken,
        refreshToken: store.refreshToken,
        memberDto: store.memberDto,
      }),
    },
  ),
);

export function useAccessToken() {
  return useAuthStore((store) => store.accessToken);
}

export function useRefreshToken() {
  return useAuthStore((store) => store.refreshToken);
}

export function useMember() {
  return useAuthStore((store) => store.memberDto);
}

export function useIsAuthenticated() {
  return useAuthStore((store) => !!store.accessToken);
}

export function useAuthActions() {
  return useAuthStore((store) => store.actions);
}
