import type {
  RegisterDto,
  LoginDto,
  UserResponseDto,
  LoginResponse,
} from './auth.types';
import { api } from '@/services';

const AUTH_API_URL = '/auth';
const REGISTER_API_URL = `${AUTH_API_URL}/register`;
const LOGIN_API_URL = `${AUTH_API_URL}/login`;
const REFRESH_API_URL = `${AUTH_API_URL}/refresh`;
const GET_ME_API_URL = `${AUTH_API_URL}/me`;
const LOGOUT_API_URL = `${AUTH_API_URL}/logout`;

export const authApi = {
  register: async (data: RegisterDto): Promise<UserResponseDto> => {
    const res = await api.post<UserResponseDto>(REGISTER_API_URL, data);
    return res.data;
  },

  login: async (data: LoginDto): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>(LOGIN_API_URL, data);
    return res.data;
  },

  refresh: async (): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>(REFRESH_API_URL);
    return res.data;
  },

  getMe: async (): Promise<UserResponseDto> => {
    const res = await api.get<UserResponseDto>(GET_ME_API_URL);
    return res.data;
  },

  logout: async (): Promise<{ message: string }> => {
    const res = await api.post<{ message: string }>(LOGOUT_API_URL);
    return res.data;
  },
};
