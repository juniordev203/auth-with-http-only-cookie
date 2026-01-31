<template>
  <MainLayout>
    <div class="max-w-2xl mx-auto">
      <h1 class="text-4xl font-bold mb-6 text-white">Profile</h1>

      <div v-if="user" class="bg-white/90 backdrop-blur-sm rounded-lg shadow-xl p-6">
        <h2 class="text-2xl font-semibold mb-6 text-gray-800">User Information</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              User ID
            </label>
            <p class="text-gray-900 text-lg">{{ user.id }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <p class="text-gray-900 text-lg">{{ user.email }}</p>
          </div>

          <div v-if="user.name">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <p class="text-gray-900 text-lg">{{ user.name }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Member Since
            </label>
            <p class="text-gray-900 text-lg">{{ formatDate(user.createdAt) }}</p>
          </div>
        </div>

        <div class="mt-8 pt-6 border-t border-gray-200">
          <router-link
            to="/"
            class="inline-block bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors font-medium"
          >
            Back to Home
          </router-link>
        </div>
      </div>

      <div v-else class="bg-white/90 backdrop-blur-sm rounded-lg shadow-xl p-6 text-center">
        <p class="text-gray-600">Loading profile...</p>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { useAuth } from '@/modules/auth/useAuth';
import MainLayout from '@/components/layouts/MainLayout.vue';

const { user } = useAuth();

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString();
};
</script>
