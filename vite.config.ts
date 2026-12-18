import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/love-proposal-/',
  plugins: [react()],
});
