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
    include: ['framer-motion', 'react', 'react-dom'],
  },
  build: {
    target: ['es2020', 'safari14'],
    sourcemap: false,
    // Using esbuild for minification (Vite default)
    // Drop console/debugger in production for smaller bundles
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Only extract massive standalone leaf libraries that don't participate 
            // in complex React context / circular dependency graphs.
            // DO NOT manually chunk React, Recharts, Framer-Motion, or Tremor, 
            // as this causes ESM execution order bugs (e.g. "createContext undefined" 
            // or "cannot access lexical declaration before initialization").
            if (id.includes('/html2canvas/')) return 'vendor-html2canvas';
            if (id.includes('/jspdf/')) return 'vendor-jspdf';
            if (id.includes('/exifreader/')) return 'vendor-exifreader';
            if (id.includes('/html5-qrcode/')) return 'vendor-qr';
            if (id.includes('/firebase/')) return 'vendor-firebase';
            
            if (id.includes('/country-state-city/')) return 'vendor-country-state-city';
            
            // Group all icons into a single chunk to reduce request fragmentation
            // (e.g. from 30+ tiny requests to 1). Using a separate vendor-icons chunk
            // as these are simple leaf modules without React context/circularity risk.
            if (id.includes('@deotech-solutions/icon-library')) return 'vendor-icons';
            
            // Let Rollup handle all other deps natively to guarantee correct initialization order
          }
        }
      },
    },
  },
});
