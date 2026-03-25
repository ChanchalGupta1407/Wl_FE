import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import compression from 'vite-plugin-compression';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    // Gzip compression for broad browser support
    compression({ algorithm: 'gzip', ext: '.gz' }),
    // Brotli compression for modern browsers (better compression ratio)
    compression({ algorithm: 'brotliCompress', ext: '.br' }),
    process.env.ANALYZE === 'true' &&
      visualizer({
        filename: 'stats.html',
        open: true,
        gzipSize: true,
        brotliSize: true,
      }),
  ].filter(Boolean),
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@services': path.resolve(__dirname, './src/store/services'),
      src: path.resolve(__dirname, './src'),
      '@deotech-icons': path.resolve(__dirname, './node_modules/@deotech-solutions/icon-library/src/icons'),
    },
  },
  optimizeDeps: {
    include: ['framer-motion', 'motion', 'react', 'react-dom'],
  },
  build: {
    sourcemap: true,
    // Using esbuild for minification (Vite default)
    // Drop console/debugger in production for smaller bundles
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/react-router-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('/chart.js/') || id.includes('/recharts/') || id.includes('/react-chartjs-2/')) {
              return 'vendor-charts';
            }
            if (id.includes('/lodash/') || id.includes('/date-fns/') || id.includes('/framer-motion/') || id.includes('/motion/')) {
              return 'vendor-utils';
            }
            if (id.includes('/firebase/')) {
              return 'vendor-firebase';
            }
            if (id.includes('/@tremor/') || id.includes('/@headlessui/')) {
              return 'vendor-ui';
            }
            if (id.includes('/react-icons/') || id.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
            return 'vendor-core'; // Collect all other NPM dependencies here
          }
        }
      },
    },
  },
});
