export interface RegisterDto {
  email: string;
  password: string;
  name?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface UserResponseDto {
  id: number;
  email: string;
  name?: string;
  createdAt: string;
}

export interface LoginResponse {
  user: UserResponseDto;
  accessToken: string;
  refreshToken: string;
}

export interface LogoutResponse {
  message: string;
}
