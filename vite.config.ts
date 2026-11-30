import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Lets the dev server answer when it is opened through an ngrok tunnel (to try the site on a
    // phone). Without this Vite refuses any host name it does not know. Dev server only.
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'],
  },
});
