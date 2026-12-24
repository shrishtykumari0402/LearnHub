import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = {
    '/gateway': {
      target: env.GATEWAY_URL || 'http://localhost:9000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/gateway/, ''),
    },
  }
  return {
    build: { rollupOptions: { output: { inlineDynamicImports: true } } },
    server: { proxy },
    preview: { proxy },
  }
})
