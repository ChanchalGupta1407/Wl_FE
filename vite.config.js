import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import compression from 'vite-plugin-compression';

export default defineConfig({
  plugins: [
    react(),
    // Gzip compression for broad browser support
    compression({ algorithm: 'gzip', ext: '.gz' }),
    // Brotli compression for modern browsers (better compression ratio)
    compression({ algorithm: 'brotliCompress', ext: '.br' }),
  ],
  define: {
    global: 'window',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@services': path.resolve(__dirname, './src/store/services'),
      src: path.resolve(__dirname, './src'),
    },
  },
  build: {
    sourcemap: true,
    // Using esbuild for minification (Vite default)
    // Drop console/debugger in production for smaller bundles
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor chunks for better caching
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-charts': ['chart.js', 'recharts', 'react-chartjs-2'],
          'vendor-ui': ['@mui/material', '@mui/x-data-grid', '@mui/x-date-pickers'],
          'vendor-utils': ['lodash', 'date-fns', 'framer-motion'],
          'vendor-icons': ['@deotech-solutions/icon-library'],
        },
      },
    },
  },
});
