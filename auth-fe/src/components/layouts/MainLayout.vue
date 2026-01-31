<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
    <!-- Navigation Header -->
    <nav class="bg-white/10 backdrop-blur-md border-b border-white/20">
      <div class="container mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <router-link
              to="/"
              class="text-white text-xl font-bold hover:text-purple-200 transition-colors"
            >
              Auth App
            </router-link>
          </div>
          
          <div class="flex items-center space-x-4">
            <router-link
              v-if="user"
              to="/profile"
              class="text-white hover:text-purple-200 transition-colors"
            >
              Profile
            </router-link>
            <button
              v-if="user"
              @click="handleLogout"
              class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="container mx-auto px-4 py-8">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuth } from '@/modules/auth/useAuth';

const router = useRouter();
const { user, logout } = useAuth();

const handleLogout = async () => {
  try {
    await logout();
    router.push({ name: 'login' });
  } catch (error) {
    console.error('Logout error:', error);
  }
};
</script>
