import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
export default defineConfig({base:'./',
  build:{rollupOptions:{output:{manualChunks:{react:['react','react-dom'],'chess':['chess.js'],studies:['./src/academy-model.mjs','./src/opening-book.mjs','./src/ending-lessons.mjs','./src/tal-lessons.mjs','./src/study-library.mjs','./src/adaptive-book.mjs']}}}},
  plugins:[react(),VitePWA({registerType:'prompt',injectRegister:null,includeAssets:['icon-192.png','icon-512.png'],manifest:{name:'Chess Desk — Personal Performance Studio',short_name:'Chess Desk',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#101714',theme_color:'#141e18',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'}]},workbox:{globPatterns:['**/*.{js,mjs,css,html,png,svg,webmanifest,wasm,txt}'],maximumFileSizeToCacheInBytes:3*1024*1024,navigateFallback:'index.html',cleanupOutdatedCaches:true,skipWaiting:false,clientsClaim:false}})]});
