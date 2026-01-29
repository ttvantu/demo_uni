// 主题切换工具函数
// 用于在App端和H5端都能正常工作的主题切换

/**
 * 应用主题到页面
 * @param {string} theme - 主题名称 ('light', 'dark', 'blue', 'green')
 */
export function applyTheme(theme) {
  console.log('应用主题:', theme)
  
  // 保存到本地存储
  const appName = 'app'
  uni.setStorageSync(`${appName}_theme`, theme)
  
  // 在 H5 环境下，更新 document.documentElement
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
    
    console.log('H5主题已应用到document.documentElement')
  }
  // #endif

  // 在 App 端，尝试更新页面元素
  // #ifdef APP-PLUS
  try {
    // 尝试多个可能的选择器
    const selectors = [
      '.page-container', 
      '.app-root', 
      'uni-page', 
      'uni-page-wrapper', 
      'uni-page-body', 
      'body'
    ]
    let pageElement = null
    
    for (const selector of selectors) {
      pageElement = document.querySelector(selector)
      if (pageElement) {
        console.log('找到页面元素:', selector)
        break
      }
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
      
      console.log('App端主题已应用到页面元素:', theme)
    } else {
      console.warn('App端未找到页面元素来应用主题')
    }
  } catch (error) {
    console.error('App端应用主题类失败:', error)
  }
  // #endif
  
  // 触发全局主题变化事件
  uni.$emit('theme-change', theme)
  
  return theme
}

/**
 * 获取当前主题
 * @returns {string} 当前主题名称
 */
export function getCurrentTheme() {
  const appName = 'app'
  return uni.getStorageSync(`${appName}_theme`) || 'light'
}

/**
 * 切换到下一个主题
 * @returns {string} 新的主题名称
 */
export function toggleTheme() {
  const themes = ['light', 'dark', 'blue', 'green']
  const currentTheme = getCurrentTheme()
  const currentIndex = themes.indexOf(currentTheme)
  const nextIndex = (currentIndex + 1) % themes.length
  const newTheme = themes[nextIndex]
  
  return applyTheme(newTheme)
}

export default {
  applyTheme,
  getCurrentTheme,
  toggleTheme
}