<template>
  <view class="page-container">
    <view class="content-wrapper">
      <!-- 主题切换 -->
      <view class="theme-switcher">
        <button class="theme-btn" @click="toggleTheme">
          <text class="theme-text">
            {{ getThemeIcon() }} {{ getThemeName() }}
          </text>
        </button>
      </view>

      <!-- 内容区域 -->
      <view class="card">
        <text class="title">动态主题演示</text>
        <text class="subtitle">
          点击右上角按钮切换主题，支持浅色、深色、蓝色、绿色主题
        </text>

        <!-- 颜色展示 -->
        <view class="color-grid">
          <view v-for="color in colors" :key="color.name" class="color-item"
            :style="{ backgroundColor: `var(--color-${color.value})` }">
            <text class="color-text">{{ color.name }}</text>
          </view>
        </view>

        <!-- 操作按钮 -->
        <view class="button-group">
          <button class="action-btn primary-btn" @click="navigateToLogin">
            登录
          </button>
          <button class="action-btn secondary-btn" @click="navigateToConfig">
            配置管理
          </button>
        </view>

        <!-- 图标展示 -->
        <view class="icon-group">
          <view class="iconfont icon-setting icon-item"></view>
          <view class="iconfont icon-eye icon-item"></view>
          <view class="iconfont icon-location icon-item"></view>
          <view class="iconfont icon-save icon-item"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import configManager from '@/utils/config'
import { applyTheme, getCurrentTheme } from '@/utils/theme'

const currentTheme = ref('light')

// 颜色列表
const colors = ref([
  { name: '主要色', value: 'primary' },
  { name: '成功色', value: 'success' },
  { name: '警告色', value: 'warning' },
  { name: '错误色', value: 'error' },
  { name: '信息色', value: 'info' }
])

// 主题切换逻辑 - 支持多种主题
const toggleTheme = () => {
  const themes = ['light', 'dark', 'blue', 'green']
  const currentIndex = themes.indexOf(currentTheme.value)
  const nextIndex = (currentIndex + 1) % themes.length
  const newTheme = themes[nextIndex]
  
  currentTheme.value = newTheme
  applyTheme(newTheme)
}

// 设置主题
const setTheme = (theme) => {
  currentTheme.value = theme
  const appName = configManager.get('app.name') || process.env.APP_NAME || 'app'
  uni.setStorageSync(`${appName}_theme`, theme)
  
  // 触发全局主题变化事件
  uni.$emit('theme-change', theme)
  
  // 在 App 端和 H5 端都尝试直接更新页面元素
  // #ifdef APP-PLUS || H5
  try {
    // 尝试多个可能的选择器
    const selectors = ['.page-container', 'uni-page', 'uni-page-wrapper', 'uni-page-body', 'body']
    let pageElement = null
    
    for (const selector of selectors) {
      pageElement = document.querySelector(selector)
      if (pageElement) break
    }
    
    if (pageElement) {
      // 移除所有主题类和属性
      pageElement.classList.remove('dark')
      pageElement.removeAttribute('data-theme')
      
      // 添加当前主题的类或属性
      if (theme === 'dark') {
        pageElement.classList.add('dark')
      } else if (theme !== 'light') {
        pageElement.setAttribute('data-theme', theme)
      }
      
      console.log('主题类已应用到页面元素:', theme)
    } else {
      console.warn('未找到页面元素来应用主题')
    }
  } catch (error) {
    console.error('应用主题类失败:', error)
  }
  // #endif
  
  console.log('页面主题切换:', theme)
}

// 获取主题图标
const getThemeIcon = () => {
  const icons = {
    'light': '☀️',
    'dark': '🌙',
    'blue': '💙',
    'green': '💚'
  }
  return icons[currentTheme.value] || '☀️'
}

// 获取主题名称
const getThemeName = () => {
  const names = {
    'light': '浅色',
    'dark': '深色',
    'blue': '蓝色',
    'green': '绿色'
  }
  return names[currentTheme.value] || '浅色'
}

// 监听主题变化事件
const handleThemeChange = (theme) => {
  console.log('页面收到主题变化:', theme, '当前主题:', currentTheme.value)
  if (currentTheme.value !== theme) {
    currentTheme.value = theme
    console.log('页面主题已更新:', currentTheme.value)
  }
}

// 初始化
onMounted(async () => {
  // 从配置或本地存储加载主题
  await configManager.loadConfig()
  const appName = configManager.get('app.name') || process.env.APP_NAME || 'app'
  const configTheme = configManager.get('theme.name', undefined)
  const savedTheme = uni.getStorageSync(`${appName}_theme`) || configTheme || 'light'

  currentTheme.value = savedTheme
  applyTheme(savedTheme)

  // 监听主题变化事件
  uni.$on('theme-change', handleThemeChange)
  // #ifdef APP-PLUS
  uni.$on('app-theme-change', handleThemeChange)
  
  // 在 App 端，延迟再次应用主题，确保DOM已完全渲染
  setTimeout(() => {
    applyTheme(savedTheme)
    console.log('App端主题已延迟应用:', savedTheme)
  }, 100)
  // #endif
})

onUnmounted(() => {
  // 移除事件监听
  uni.$off('theme-change', handleThemeChange)
  // #ifdef APP-PLUS
  uni.$off('app-theme-change', handleThemeChange)
  // #endif
})

// 导航到登录页
const navigateToLogin = () => {
  uni.navigateTo({
    url: '/pages/login/login'
  })
}

// 导航到配置页
const navigateToConfig = () => {
  uni.navigateTo({
    url: '/pages/config/config'
  })
}
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: var(--color-bg-primary);
  color: var(--color-text-primary);
  transition: all 0.3s ease;
}

.content-wrapper {
  padding: 32rpx;
}

.theme-switcher {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 32rpx;
}

.theme-btn {
  padding: 16rpx 32rpx;
  border-radius: 50rpx;
  background-color: var(--color-bg-tertiary);
  border: 1px solid var(--color-border-primary);
  transition: all 0.3s ease;
  
  &:hover {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    
    .theme-text {
      color: var(--color-text-inverse);
    }
  }
}

.theme-text {
  color: var(--color-text-primary);
  font-size: 28rpx;
  transition: color 0.3s ease;
}

.card {
  background-color: var(--color-card);
  border-radius: 16rpx;
  padding: 48rpx;
  box-shadow: 0 4rpx 12rpx var(--color-shadow-light);
  transition: all 0.3s ease;
}

.title {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: var(--color-primary);
  margin-bottom: 16rpx;
}

.subtitle {
  display: block;
  color: var(--color-text-secondary);
  font-size: 28rpx;
  margin-bottom: 48rpx;
}

.color-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 32rpx;
  margin-bottom: 48rpx;
}

.color-item {
  padding: 32rpx;
  border-radius: 12rpx;
  text-align: center;
  min-height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
  
  &:hover {
    transform: scale(1.05);
  }
}

.color-text {
  color: white !important;
  font-size: 28rpx;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.button-group {
  display: flex;
  gap: 32rpx;
  margin-bottom: 32rpx;
}

.action-btn {
  flex: 1;
  padding: 24rpx 32rpx;
  border-radius: 50rpx;
  font-size: 32rpx;
  text-align: center;
  transition: all 0.3s ease;
  border: none;
  
  &:hover {
    opacity: 0.8;
    transform: translateY(-2rpx);
  }
}

.primary-btn {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.secondary-btn {
  background-color: var(--color-secondary);
  color: var(--color-text-inverse);
}

.icon-group {
  display: flex;
  gap: 32rpx;
  justify-content: center;
}

.icon-item {
  font-size: 48rpx;
  transition: all 0.3s ease;
  
  &:hover {
    transform: scale(1.2);
  }
}

/* 为不同主题的图标设置颜色 */
.iconfont:nth-child(1) { color: var(--color-error); }
.iconfont:nth-child(2) { color: var(--color-info); }
.iconfont:nth-child(3) { color: var(--color-success); }
.iconfont:nth-child(4) { color: var(--color-warning); }
</style>