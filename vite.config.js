import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    basicSsl()
  ],
  server: {
    port: 3000,
    host: true, // Listen on all addresses
    strictPort: true,
    proxy: {
      '/api/smartmixin': {
        target: 'https://api2.smartmixin.io',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api\/smartmixin/, '/api')
      },
      '/.netlify/functions': {
        target: 'http://localhost:9999',
        changeOrigin: true,
        secure: false
      }
    }
  },
  resolve: {
    alias: {
      'fuse.js': path.resolve(__dirname, 'node_modules/fuse.js/dist/fuse.mjs'),
      'util': 'util'
    }
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
  },
  optimizeDeps: {
    include: ['fuse.js']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('commonjsHelpers')) return 'vendor-cjs';
          if (!id.includes('node_modules')) return;
          if (/[/\\]node_modules[/\\]leaflet[/\\]/.test(id)) return 'vendor-leaflet';
          if (/[/\\]node_modules[/\\]@supabase[/\\]/.test(id)) return 'vendor-supabase';
          if (/[/\\]node_modules[/\\]html2canvas[/\\]/.test(id)) return 'vendor-html2canvas';
          if (/[/\\]node_modules[/\\]html5-qrcode[/\\]/.test(id)) return 'vendor-qrcode';
        }
      }
    }
  }
});
