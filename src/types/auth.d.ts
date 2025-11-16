type MemberRole = "MANAGER" | "ADMIN";

interface MemberDto {
  id: number;
  email: string;
  nickname: string | null;
  roles: MemberRole[];
  joinedAt: string | null;
}

interface SignUpRequest {
  email: string;
  password: string;
  nickname: string;
}

interface SignInRequest {
  email: string;
  password: string;
}

interface SignInResponse {
  accessToken: string;
  refreshToken: string;
  memberDto: MemberDto;
}

interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}
