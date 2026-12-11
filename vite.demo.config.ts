import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// Static build for the GitHub Pages review demo. The production build keeps
// the normal root base and the API driven services list.
export default defineConfig({
  base: '/one-dental-lab/',
  define: {
    __STATIC_DEMO__: 'true',
  },
  plugins: [
    react(),
    {
      name: 'static-demo-noindex',
      transformIndexHtml(html) {
        return html.replace(
          '</head>',
          '    <meta name="robots" content="noindex, nofollow" />\n  </head>',
        );
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, 'shared'),
    },
  },
  build: {
    outDir: 'dist-demo',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
