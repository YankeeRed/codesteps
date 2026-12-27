import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative paths let the same build run inside the APK and from any web folder.
export default defineConfig({ base: './', plugins: [react()], worker: { format: 'es' }, build: { target: 'es2022', chunkSizeWarningLimit: 900 } });
