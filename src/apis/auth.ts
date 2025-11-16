import axios from "axios";
import jwtAxios from "./axios";

const API_SERVER = import.meta.env.VITE_API_SERVER;

export async function signUp({ email, password, nickname }: SignUpRequest) {
  const response = await axios.post(`${API_SERVER}/api/v1/members`, {
    email,
    password,
    nickname,
  });

  return response.data;
}

export async function signIn(req: SignInRequest) {
  const { data } = await jwtAxios.post("/sessions", req);
  return data;
}

export async function signOut() {
  await jwtAxios.delete("/sessions/current");
}

export async function refreshTokenApi(refreshToken: string) {
  const { data } = await jwtAxios.post("/tokens/refresh", null, {
    params: { refreshToken },
  });
  return data;
}
