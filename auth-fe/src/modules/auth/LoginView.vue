<template>
  <div>
    <div class="bg-white rounded-lg shadow-2xl p-8">
      <h1 class="text-3xl font-bold mb-6 text-center text-gray-800">Login</h1>

      <div
        v-if="$route.query.registered === 'true'"
        class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4"
      >
        Registration successful! Please login.
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            id="email"
            v-model="formData.email"
            type="email"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            id="password"
            v-model="formData.password"
            type="password"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Password"
          />
        </div>

        <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {{ error }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          <span v-if="loading">Logging in...</span>
          <span v-else>Login</span>
        </button>
      </form>

      <div class="mt-4 text-center">
        <p class="text-sm text-gray-600">
          Don't have an account?
          <router-link to="/auth/register" class="text-blue-500 hover:underline font-medium">
            Register here
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from './useAuth';
import type { LoginDto } from './auth.types';

const router = useRouter();
const route = useRoute();
const { login, loading, error } = useAuth();

const formData = ref<LoginDto>({
  email: '',
  password: '',
});

const handleLogin = async () => {
  try {
    await login(formData.value);
    const redirect = (route.query.redirect as string) || '/';
    router.push(redirect);
  } catch (err) {
    console.error('Login error:', err);
  }
};
</script>
