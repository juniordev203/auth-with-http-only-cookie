import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean;
    requiresGuest?: boolean;
    title?: string;
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: {
      requiresAuth: true,
      title: 'Home',
    },
  },
  {
    path: '/auth',
    component: () => import('@/components/layouts/AuthRouterView.vue'),
    meta: {
      requiresGuest: true,
      title: 'Auth',
    },
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('@/modules/auth/LoginView.vue'),
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('@/modules/auth/RegisterView.vue'),
      },
    ],
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: {
      requiresAuth: true,
      title: 'Profile',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: {
      title: 'Not Found',
    },
  },
];

/**
 * Create router instance. Uses the web history mode.
 * @returns {Router} The router instance.
 */
const router = createRouter({
  history: createWebHistory(),
  routes,
});

  /**
   * Navigation guard - Authentication check.
   */
router.beforeEach(async (to, _from, next) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - Authentication App`;
  }

  const { useAuthStore } = await import('@/stores/auth.store');
  const { useAuth } = await import('@/modules/auth/useAuth');
  
  const store = useAuthStore();
  const { getMe } = useAuth();

  if (to.meta.requiresAuth) {
    try {
      if (!store.user) {
        await getMe();
      }

      if (!store.isAuthenticated) {
        next({ name: 'login', query: { redirect: to.fullPath } });
        return;
      }

      next();
    } catch (error) {
      store.clearUser();
      next({ name: 'login', query: { redirect: to.fullPath } });
    }
  }
  else if (to.meta.requiresGuest) {
    if (store.isAuthenticated) {
      next({ name: 'home' });
      return;
    }

    try {
      await getMe();
      if (store.isAuthenticated) {
        next({ name: 'home' });
      } else {
        next();
      }
    } catch {
      next();
    }
  } else {
    next();
  }
});

export default router;
