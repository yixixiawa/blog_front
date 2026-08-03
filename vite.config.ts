import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  // 添加 base 路径，根据你的部署路径调整
  base: '/',

  plugins: [
    vue(),
    AutoImport({
      // 自动导入 Vue 相关函数，如：ref, reactive, toRef 等
      imports: [
        'vue',
        'vue-router',
        'pinia',
        {
          'element-plus': ['ElMessage', 'ElMessageBox', 'ElNotification', 'ElLoading']
        }
      ],
      resolvers: [ElementPlusResolver()],
      // 自动导入的类型声明文件位置
      dts: 'auto-imports.d.ts',
      // 不要在 eslint 配置中生成全局变量
      eslintrc: {
        enabled: false,
      },
    }),
    Components({
      // 自动导入组件的目录 - 修正路径为复数 components
      dirs: [
        'src/components',
        'src/view/backside',
        'src/view/components',
        'src/view/second_router'
      ],
      // 组件的有效文件扩展名
      extensions: ['vue'],
      // 允许自动导入并注册组件本身
      include: [/\.vue$/, /\.vue\?vue/],
      resolvers: [ElementPlusResolver()],
      // 自动导入的组件类型声明文件位置
      dts: 'components.d.ts',
    }),
  ],

  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    // 使用新的 rollup 配置方式
    rollupOptions: {
      output: {
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          // 使用 assetInfo.names?.[0] 或 assetInfo.originalFileNames?.[0] 替代 name
          const fileName = assetInfo.names?.[0] || assetInfo.originalFileNames?.[0] || 'unknown'
          const info = fileName.split('.')
          const extType = info[info.length - 1]

          if (/\.(png|jpe?g|gif|svg|webp|ico)(\?.*)?$/i.test(fileName)) {
            return `assets/img/[name]-[hash][extname]`
          }
          if (/\.(woff2?|eot|ttf|otf)(\?.*)?$/i.test(fileName)) {
            return `assets/fonts/[name]-[hash][extname]`
          }
          if (/\.css$/i.test(extType)) {
            return `assets/css/[name]-[hash][extname]`
          }
          return `assets/[name]-[hash][extname]`
        }
      }
    }
  },

  server: {
    host: '0.0.0.0',
    port: 23357,
    allowedHosts: ['yixixiawa.top', 'localhost'],
    cors: true,
    // 移除代理配置，让前端直接请求后端
  },

  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    }
  }
});