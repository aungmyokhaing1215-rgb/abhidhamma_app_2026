import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(),
    tailwindcss(),
  ],
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor',
              test: /node_modules[\\/]/,
            },
            {
              debugName: 'data-files',
              name: (moduleId) => {
                const normalized = moduleId.replace(/\\/g, '/');
                if (!normalized.includes('/src/lib/data/')) return null;
                const fileName = normalized.split('/').pop() ?? '';
                if (fileName.includes('.md')) {
                  return (
                    'book-' +
                    fileName
                      .split('.')[0]
                      .replace(/[^a-z0-9_-]/gi, '-')
                      .toLowerCase()
                  );
                }
                if (/^00[1-9]_.*\.json$/.test(fileName)) {
                  return 'data-' + fileName.replace(/\.json$/, '').toLowerCase();
                }
                if (fileName.endsWith('.json')) return 'data-core';
                return null;
              },
              test: /src[\\/]lib[\\/]data[\\/]/,
            },
          ],
        },
      },
    },
  },
})
