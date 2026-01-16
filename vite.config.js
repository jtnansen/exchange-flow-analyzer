import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    define: {
      __NANSEN_API_KEY__: JSON.stringify(env.NANSEN_API_KEY)
    },
    server: {
      proxy: {
        '/api/nansen': {
          target: 'https://api.nansen.ai',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/nansen/, ''),
          configure: (proxy, options) => {
            proxy.on('proxyReq', (proxyReq, req, res) => {
              // Add API key to outgoing request
              proxyReq.setHeader('apiKey', env.NANSEN_API_KEY);
            });
          }
        }
      }
    }
  }
})
