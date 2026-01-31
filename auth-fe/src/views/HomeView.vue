<template>
  <MainLayout>
    <div class="max-w-4xl mx-auto">
      <h1 class="text-4xl font-bold mb-6 text-white">Welcome Home</h1>
      
      <div v-if="user" class="bg-white/90 backdrop-blur-sm rounded-lg shadow-xl p-6">
        <h2 class="text-2xl font-semibold mb-4 text-gray-800">User Information</h2>
        <div class="space-y-3">
          <div class="flex items-center space-x-3">
            <span class="font-medium text-gray-700 w-24">ID:</span>
            <span class="text-gray-900">{{ user.id }}</span>
          </div>
          <div class="flex items-center space-x-3">
            <span class="font-medium text-gray-700 w-24">Email:</span>
            <span class="text-gray-900">{{ user.email }}</span>
          </div>
          <div v-if="user.name" class="flex items-center space-x-3">
            <span class="font-medium text-gray-700 w-24">Name:</span>
            <span class="text-gray-900">{{ user.name }}</span>
          </div>
          <div class="flex items-center space-x-3">
            <span class="font-medium text-gray-700 w-24">Created At:</span>
            <span class="text-gray-900">{{ formatDate(user.createdAt) }}</span>
          </div>
        </div>
      </div>

      <div v-else-if="loading" class="bg-white/90 backdrop-blur-sm rounded-lg shadow-xl p-6 text-center">
        <p class="text-gray-600">Loading user information...</p>
      </div>

      <div class="mt-6 flex space-x-4">
        <router-link
          to="/profile"
          class="inline-block bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-lg font-medium transition-colors backdrop-blur-sm"
        >
          View Profile
        </router-link>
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
