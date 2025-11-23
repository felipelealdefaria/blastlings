import { defineConfig } from 'vite';

export default defineConfig({
  // Enable hot module replacement for better development experience
  server: {
    port: 3000,
    open: true
  },
  
  // Configure build output
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  
  // Resolve path aliases
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  
  // Optimize for game development
  optimizeDeps: {
    include: ['phaser']
  }
});