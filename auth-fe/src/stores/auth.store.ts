import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { UserResponseDto } from '@/modules/auth/auth.types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserResponseDto | null>(null);

  const isAuthenticated = computed(() => user.value !== null);
  const userId = computed(() => user.value?.id ?? null);
  const userEmail = computed(() => user.value?.email ?? null);

  const setUser = (newUser: UserResponseDto | null) => {
    user.value = newUser;
  };

  const clearUser = () => {
    user.value = null;
  };

  return {
    user,
    isAuthenticated,
    userId,
    userEmail,
    setUser,
    clearUser,
  };
});
