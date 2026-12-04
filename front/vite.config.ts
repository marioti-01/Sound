import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Sempre na 5173 (a porta liberada no CORS da API).
    // Se ela estiver ocupada, o Vite avisa em vez de ir para a 5174.
    port: 5173,
    strictPort: true,
    open: false
  }
})
