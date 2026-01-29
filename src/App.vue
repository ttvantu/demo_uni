<template>
  <view class="app-root" :class="themeClass" :data-theme="currentTheme">
    <!-- 页面内容 -->
    <router-view />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLaunch } from '@dcloudio/uni-app'
import configManager from '@/utils/config'

//app name
const appName = ref('')

// 主题状态
const currentTheme = ref('light')

// 主题类名计算属性
const themeClass = computed(() => {
  return currentTheme.value === 'dark' ? 'dark' : ''
})



/**
 * 初始化配置
 */
const initConfig = async () => {
  try {
    // 每次启动时重新加载配置，确保能读取到最新的 JSON 文件
    await configManager.reload()
    const config = configManager.getAll()
    console.log('应用配置加载完成:', config)

    // 安全获取 app.name
    appName.value = configManager.get('app.name') || process.env.APP_NAME || 'app'

    // 将配置挂载到全局，方便访问
    // #ifdef H5
    if (typeof window !== 'undefined') {
      // window.$config = configManager
    }
    // #endif
  } catch (error) {
    console.error('配置加载失败:', error)
    // 如果配置加载失败，使用默认值
    appName.value = 'app'
  }
}

/**
 * 初始化主题
 */
const initTheme = () => {
  try {
    const appNameValue = appName.value || 'app'
    // 优先级：1. JSON 配置文件中的主题 2. 本地存储的主题 3. 默认值 'light'
    const configTheme = configManager.get('theme.name', undefined)
    const cachedTheme = uni.getStorageSync(`${appNameValue}_theme`)

    // 如果配置中有值，优先使用配置；否则使用缓存；都没有则使用默认值
    const finalTheme = configTheme !== undefined ? configTheme : (cachedTheme || 'light')

    console.log('主题加载:', {
      configTheme: configTheme !== undefined ? configTheme : '(未配置)',
      cachedTheme: cachedTheme || '(无缓存)',
      finalTheme,
      appName: appNameValue
    })

    setTheme(finalTheme)
  } catch (error) {
    console.error('主题加载失败:', error)
    // 如果加载失败，使用默认主题
    setTheme('light')
  }
}

/**
 * 设置主题
 * @param {string} theme - 主题名称 'light' | 'dark' | 'blue' | 'green'
 */
const setTheme = (theme) => {
  console.log('设置主题:', theme, '当前主题:', currentTheme.value)
  const oldTheme = currentTheme.value
  currentTheme.value = theme
  const appNameValue = appName.value || 'app'
  uni.setStorageSync(`${appNameValue}_theme`, theme)

  // 在 H5 环境下，更新 document.documentElement 的类和属性
  // #ifdef H5
  if (typeof document !== 'undefined') {
    const html = document.documentElement
    
    // 移除所有主题类
    html.classList.remove('dark')
    html.removeAttribute('data-theme')
    
    // 添加当前主题的类或属性
    if (theme === 'dark') {
      html.classList.add('dark')
    } else if (theme !== 'light') {
      html.setAttribute('data-theme', theme)
    }
  }
  // #endif

  // 在 App 端，通过更新页面根元素的类和属性来应用主题
  // #ifdef APP-PLUS
  // 获取当前页面实例
  const pages = getCurrentPages()
  if (pages.length > 0) {
    const currentPage = pages[pages.length - 1]
    if (currentPage && currentPage.$el) {
      const pageElement = currentPage.$el
      
      // 移除所有主题类
      pageElement.classList.remove('dark')
      pageElement.removeAttribute('data-theme')
      
      // 添加当前主题的类或属性
      if (theme === 'dark') {
        pageElement.classList.add('dark')
      } else if (theme !== 'light') {
        pageElement.setAttribute('data-theme', theme)
      }
    }
  }
  // #endif

  // 在 app 端，通过全局事件通知所有页面更新主题
  // #ifdef APP-PLUS
  uni.$emit('app-theme-change', theme)
  console.log('App端：主题已更新', {
    oldTheme,
    newTheme: theme,
    currentTheme: currentTheme.value
  })
  // #endif
}

// 应用启动时的生命周期
onLaunch(async () => {
  console.log('App Launch')
  console.log('APP_NAME', appName.value)

  // 初始化配置
  await initConfig()

  // 初始化主题
  initTheme()

  // 监听主题变化事件（从配置页面触发）
  uni.$on('theme-change', (theme) => {
    console.log('收到主题变化事件:', theme)
    setTheme(theme)
  })
})

// 导出方法，供外部调用（如果需要）
defineExpose({
  setTheme
})
</script>

<style lang="scss">
/* 全局样式 */
.app-root {
  width: 100%;
  height: 100%;
  /* 确保 CSS 变量能正确继承到所有子元素 */
}

/* 页面基础样式 - 所有主题变量都在 theme.scss 中定义 */
page {
  background-color: var(--color-bg-primary) !important;
  color: var(--color-text-primary) !important;
}

/* App端特殊处理，确保主题样式正确应用 */
/* #ifdef APP-PLUS */
.dark page {
  background-color: #000000 !important;
}

[data-theme="blue"] page {
  background-color: #f0f8ff !important;
}

[data-theme="green"] page {
  background-color: #f0fff4 !important;
}
/* #endif */

/* 主题切换通过CSS变量自动处理，无需额外的样式覆盖 */
/* 所有主题相关的样式都在 theme.scss 中统一定义 */
</style>