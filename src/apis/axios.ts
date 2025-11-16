import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

import { SessionPayload, useAuthStore } from "@/store/auth-store";

const API_SERVER = import.meta.env.VITE_API_SERVER;

// ==== Refresh API (기본 axios 사용) ====
async function refreshJwt(accessToken: string, refreshToken: string) {
  const headers: Record<string, string> = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await axios.post(`${API_SERVER}/api/v1/tokens/refresh`, null, {
    params: { refreshToken },
    headers,
  });

  return res.data as {
    accessToken: string;
    refreshToken: string;
  };
}

// ==== jwtAxios 인스턴스 ====
const jwtAxios = axios.create({
  baseURL: `${API_SERVER}/api/v1`,
  withCredentials: true,
});

/* =========================
 * 요청 인터셉터
 * ========================= */
jwtAxios.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // ❗ 여기서는 훅 X, getState()만 사용
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (err) => Promise.reject(err),
);

/* =========================
 * 응답 인터셉터 (401 → RefreshToken)
 * ========================= */
let isRefreshing = false;
let waiters: Array<(newToken: string) => void> = [];

const notifyAll = (token: string) => {
  waiters.forEach((resolve) => resolve(token));
  waiters = [];
};

jwtAxios.interceptors.response.use(
  (res: AxiosResponse) => res,
  async (error: AxiosError) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!original || original._retry || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const url = original.url ?? "";

    // refresh 요청 자체에서의 401은 재시도 금지
    if (url.includes("/api/v1/tokens/refresh")) {
      return Promise.reject(error);
    }

    original._retry = true;

    // ❗ 여기서도 전부 getState()
    const { accessToken, refreshToken, memberDto, actions } =
      useAuthStore.getState() as {
        accessToken: string;
        refreshToken: string;
        memberDto: MemberDto | null;
        actions: {
          setSession: (p: SessionPayload) => void;
          removeSession: () => void;
        };
      };

    useAuthStore.getState() as {};

    const { setSession, removeSession } = actions;

    if (!refreshToken) {
      removeSession();
      return Promise.reject(error);
    }

    try {
      // 이미 다른 요청이 refresh 중이면 새 토큰을 기다렸다가 재시도
      if (isRefreshing) {
        const newToken = await new Promise<string>((resolve) =>
          waiters.push(resolve),
        );

        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${newToken}`;
        return jwtAxios(original);
      }

      isRefreshing = true;

      const refreshed = await refreshJwt(accessToken, refreshToken);

      // ✅ zustand 세션 갱신
      setSession({
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken,
        memberDto: memberDto as MemberDto,
      });

      isRefreshing = false;
      notifyAll(refreshed.accessToken);

      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${refreshed.accessToken}`;

      return jwtAxios(original);
    } catch (e) {
      isRefreshing = false;
      waiters = [];
      useAuthStore.getState().actions.removeSession(); // ❗ 여기서도 getState()
      return Promise.reject(e);
    }
  },
);

export default jwtAxios;
