import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Ignore backend-generated files and folders to prevent unnecessary page reloads.
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: [
          'data/**',
          '**/data/**',
          '**/*.db',
          '**/*.sqlite',
          '**/*.sqlite3',
          'monitored_folder/**',
          '**/monitored_folder/**',
          'logs/**',
          '**/logs/**',
          '__pycache__/**',
          '**/__pycache__/**',
          'venv/**',
          '**/venv/**',
          path.resolve(__dirname, 'data'),
          path.resolve(__dirname, 'monitored_folder'),
          path.resolve(__dirname, 'logs'),
          path.resolve(__dirname, '__pycache__'),
          path.resolve(__dirname, 'venv')
        ]
      },
    },
  };
});
