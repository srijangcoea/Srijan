import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publicNames = new Set([
    'VITE_API_URL',
    'VITE_BACKEND_URL',
    'VITE_TURNSTILE_SITE_KEY',
    // Verified non-sensitive Vercel system environment variables
    'VITE_VERCEL',
    'VITE_VERCEL_ENV',
    'VITE_VERCEL_TARGET_ENV',
    'VITE_VERCEL_URL',
    'VITE_VERCEL_BRANCH_URL',
    'VITE_VERCEL_PROJECT_PRODUCTION_URL',
    'VITE_VERCEL_REGION',
    'VITE_VERCEL_GIT_PROVIDER',
    'VITE_VERCEL_GIT_REPO_SLUG',
    'VITE_VERCEL_GIT_REPO_OWNER',
    'VITE_VERCEL_GIT_REPO_ID',
    'VITE_VERCEL_GIT_COMMIT_REF',
    'VITE_VERCEL_GIT_COMMIT_SHA',
    'VITE_VERCEL_GIT_PREVIOUS_SHA',
    'VITE_VERCEL_GIT_COMMIT_MESSAGE',
    'VITE_VERCEL_GIT_COMMIT_AUTHOR_LOGIN',
    'VITE_VERCEL_GIT_COMMIT_AUTHOR_NAME',
    'VITE_VERCEL_GIT_PULL_REQUEST_ID',
  ]);
  if (mode === 'production') {
    for (const [name, value] of Object.entries(env)) {
      if (!name.startsWith('VITE_')) continue;
      if (!publicNames.has(name)) throw new Error('Unexpected public environment variable: ' + name);
      if (name.endsWith('_URL') && value) {
        const url = new URL(value, 'https://example.invalid');
        if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
            /[\\]/.test(value) || value.startsWith('//')) throw new Error('Unsafe frontend API URL');
      }
    }
  }
  const rawTarget = env.VITE_API_URL || env.VITE_BACKEND_URL || 'http://localhost:9000';
  // Strip trailing /api if present for proxy target
  const backendUrl = rawTarget.trim().replace(/\/api\/?$/, '');

  return {
    plugins: [react()],
    esbuild: mode === 'production' ? { drop: ['console', 'debugger'] } : {},
    build: {
      target: 'esnext',
      minify: 'esbuild',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('fflate') || id.includes('file-saver')) {
                return 'vendor-export';
              }
              if (id.includes('recharts')) {
                return 'vendor-charts';
              }
              // Split GSAP into its own chunk — keeps main bundle lean
              if (id.includes('gsap')) {
                return 'vendor-gsap';
              }
            }
          },
        },
      },
      chunkSizeWarningLimit: 800,
    },
    server: {
      port: 3000,
      open: true,
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },
  };
});
