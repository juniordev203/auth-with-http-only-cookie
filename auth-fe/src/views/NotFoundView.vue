<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
    <div class="text-center">
      <h1 class="text-8xl font-bold text-white mb-4">404</h1>
      <h2 class="text-3xl font-semibold text-white mb-4">Page Not Found</h2>
      <p class="text-white/90 text-lg mb-8 max-w-md mx-auto">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <router-link
        to="/"
        class="inline-block bg-white/20 hover:bg-white/30 text-white px-8 py-3 rounded-lg font-medium transition-colors backdrop-blur-sm"
      >
        Go Home
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
// 404 Not Found page
</script>
