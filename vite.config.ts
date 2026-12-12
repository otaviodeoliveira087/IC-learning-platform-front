import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const apiUrl = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL?.trim()
  let parsedUrl: URL

  try {
    parsedUrl = new URL(apiUrl ?? '')
  } catch {
    throw new Error('Defina VITE_API_URL com o endereço HTTP(S) da API antes de iniciar ou publicar o frontend.')
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password) {
    throw new Error('VITE_API_URL deve ser um endereço HTTP(S) da API, sem usuário ou senha.')
  }

  return {
    plugins: [react()],
    base: '/',
  }
})
