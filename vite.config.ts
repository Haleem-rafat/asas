import react from '@vitejs/plugin-react'
import path from 'path'
import {defineConfig} from 'vite'
import svgr from 'vite-plugin-svgr'

export default defineConfig({
  resolve: {
    alias: {
      types: `${path.resolve(__dirname, './src/app/types/')}`,
      pages: path.resolve(__dirname, './src/pages'),
      components: `${path.resolve(__dirname, './src/components/')}`,
      lib: `${path.resolve(__dirname, './src/lib/')}`,

      '@': path.resolve(__dirname, './src/'),
    },
  },
  build: {
    outDir: 'build',
  },

  plugins: [
    react(),

    svgr({
      svgrOptions: {
        icon: true,
      },
    }),
  ],
})
