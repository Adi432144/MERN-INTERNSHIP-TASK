import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig(({mode})=>{
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins:[react(), tailwindcss()],
    server:{ proxy:{ '/api': env.VITE_API_PROXY || 'http://localhost:5016' } },
    build:{
      sourcemap:false,
      cssCodeSplit:true,
      rollupOptions:{ output:{ manualChunks:{ 'react-vendor':['react','react-dom'], 'http-vendor':['axios'] } } }
    },
    test:{ environment:'jsdom', setupFiles:'./src/test/setup.js', globals:true }
  }
})
