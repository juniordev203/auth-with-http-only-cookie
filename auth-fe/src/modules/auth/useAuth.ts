import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { authApi } from './auth.api';
import { handleApiError, isAuthError } from '@/utils/error-handler';
import type { LoginDto, RegisterDto } from './auth.types';

export function useAuth() {
  const store = useAuthStore();
  const loading = ref(false);
  const error = ref<string | null>(null);

  const register = async (data: RegisterDto) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await authApi.register(data);
      store.setUser(response);
      return response;
    } catch (err) {
      error.value = handleApiError(err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const login = async (data: LoginDto) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await authApi.login(data);
      store.setUser(response.user);
      return response;
    } catch (err) {
      error.value = handleApiError(err);
      
      if (isAuthError(err)) {
        store.clearUser();
      }
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const refresh = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await authApi.refresh();
      store.setUser(response.user);
      return response;
    } catch (err) {
      error.value = handleApiError(err);

      if (isAuthError(err)) {
        store.clearUser();
      }

      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getMe = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await authApi.getMe();
      store.setUser(response);
      return response;
    } catch (err) {
      error.value = handleApiError(err);
      
      if (isAuthError(err)) {
        store.clearUser();
      }
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const logout = async () => {
    loading.value = true;
    error.value = null;

    try {
      await authApi.logout();
      store.clearUser();
    } catch (err) {
      error.value = handleApiError(err);
      store.clearUser();
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    userId: store.userId,
    userEmail: store.userEmail, 
    loading,
    error,
    register,
    login,
    refresh,
    getMe,
    logout,
  };
}
