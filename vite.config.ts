
// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Production Vite Configuration                         ║
// ║              Optimized for bundle size <500KB gzipped                       ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react({
      // Use SWC for faster builds
      jsxRuntime: 'automatic'
    }),

    // Bundle analyzer
    visualizer({
      filename: './dist/stats.html',
      open: false,
      gzipSize: true,
      brotliSize: true
    })
  ],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Target modern browsers
    target: 'es2020',

    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log']
      }
    },

    // Code splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          'socket-vendor': ['socket.io-client'],
          
          // Feature chunks
          'auth': ['./src/pages/Login.tsx', './src/pages/Register.tsx'],
          'feed': ['./src/pages/Feed.tsx', './src/components/PostCard.tsx'],
          'profile': ['./src/pages/Profile.tsx'],
          'messages': ['./src/pages/Messages.tsx'],
          'settings': ['./src/pages/Settings.tsx']
        },
        
        // Chunk naming
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },

    // Chunk size warnings
    chunkSizeWarningLimit: 500, // KB

    // Source maps (only for production debugging)
    sourcemap: process.env.NODE_ENV === 'production' ? 'hidden' : true
  },

  // Optimization
  optimizeDeps: {
    include: ['react', 'react-dom', 'socket.io-client'],
    exclude: ['@radix-ui/*']
  },
  
  server: {
    port: 5173,
    host: 'localhost',
    open: true,
    hmr: false
  },
});