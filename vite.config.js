import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// 读取 package.json
// const packageJson = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8'))

export default defineConfig({
  // define: {
  //   'process.env.APP_NAME': JSON.stringify(packageJson.name),
  //   'process.env.APP_VERSION': JSON.stringify(packageJson.version),
  // },
  plugins: [
    uni(),
  ],
  
  build: {
    rollupOptions: {
      output: {
        // 输出配置
        format: 'es', // 对于 app 端，使用 es 格式
        
        // JS 文件输出到 assets/js/
        // 注意：chunkFileNames 处理代码分割的 chunk，entryFileNames 处理入口文件
        // 使用函数形式可以更精确地控制输出路径
        chunkFileNames: (chunkInfo) => {
          // 所有 JS chunk 都输出到 assets/js/
          return `assets/js/[name]-[hash].js`
        },
        entryFileNames: (chunkInfo) => {
          // 所有入口 JS 文件都输出到 assets/js/（包括 pages-xxx-xxx.js）
          return `assets/js/[name]-[hash].js`
        },
        
        // 确保不使用代码分割
        manualChunks: undefined,
        
        // 资源文件（CSS、图片、字体等）输出配置
        assetFileNames(assetInfo) {
          // 获取文件扩展名
          const info = assetInfo.name ? assetInfo.name.split('.') : []
          const ext = info.length > 1 ? info[info.length - 1].toLowerCase() : ''
          const name = assetInfo.name || ''
          
          // CSS 文件 → assets/css/（包括所有 CSS 文件，如 uni.xxx.css）
          if (ext === 'css') {
            return `assets/css/[name]-[hash][extname]`
          }
          
          // 图片文件 → assets/img/
          const imgExts = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico', 'bmp']
          if (imgExts.includes(ext)) {
            return `assets/img/[name]-[hash][extname]`
          }
          
          // 字体文件 → assets/fonts/
          const fontExts = ['woff', 'woff2', 'ttf', 'otf', 'eot']
          if (fontExts.includes(ext)) {
            return `assets/fonts/[name]-[hash][extname]`
          }
          
          // 其他资源文件 → assets/
          return `assets/[name]-[hash][extname]`
        }
      }
    }
  },
  
  css: {
    postcss: {
      plugins: [
        tailwindcss,
        autoprefixer,
        // 其他 PostCSS 插件
      ]
    },
     preprocessorOptions: {
      scss: {
        // 使用现代 Sass API（避免 legacy JS API 警告）
        api: 'modern-compiler',
        // 抑制废弃警告
        silenceDeprecations: ['import', 'legacy-js-api']
      }
    }
  },
  
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})