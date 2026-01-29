/** @type {import('tailwindcss').Config} */
module.exports = {
  // 重要：只扫描需要的文件，减少包体积
  content: [
    './src/**/*.{vue,js,ts,jsx,tsx}',
    './pages/**/*.vue',
    './components/**/*.vue',
    './App.vue'
  ],
  
  // 配置暗黑模式：使用 class 策略（通过添加 .dark 类来切换）
  darkMode: 'class',
  
  // UniApp 特殊配置
  corePlugins: {
    // 禁用 preflight，避免与 uni-app 样式冲突
    preflight: false,
    
    // 按需启用插件，减少体积
    float: false, // uni-app 中浮动布局有限制
    objectFit: false,
    objectPosition: false,
    clear: false,
  },
  
  theme: {
    extend: {
      // 自定义颜色（配合动态主题）
      colors: {
        primary: 'var(--color-primary, #007aff)',
        secondary: 'var(--color-secondary, #5856d6)',
        success: 'var(--color-success, #34c759)',
        warning: 'var(--color-warning, #ff9500)',
        error: 'var(--color-error, #ff3b30)',
        
        // 文字颜色
        'text-primary': 'var(--color-text-primary, #000000)',
        'text-secondary': 'var(--color-text-secondary, #666666)',
        'text-tertiary': 'var(--color-text-tertiary, #999999)',
        
        // 背景颜色
        'bg-primary': 'var(--color-bg-primary, #ffffff)',
        'bg-secondary': 'var(--color-bg-secondary, #f2f2f7)',
        'bg-tertiary': 'var(--color-bg-tertiary, #e5e5ea)',
      },
      
      // 适配 uni-app 的间距系统
      spacing: {
        'safe-top': 'var(--safe-area-inset-top)',
        'safe-bottom': 'var(--safe-area-inset-bottom)',
        'safe-left': 'var(--safe-area-inset-left)',
        'safe-right': 'var(--safe-area-inset-right)',
      },
      
      // 适配 uni-app 的圆角
      borderRadius: {
        'lg': '12rpx',
        'md': '8rpx',
        'sm': '4rpx',
      },
      
      // 字体大小（使用 rpx 适配多端）
      fontSize: {
        'xs': ['24rpx', '32rpx'],
        'sm': ['28rpx', '40rpx'],
        'base': ['32rpx', '48rpx'],
        'lg': ['36rpx', '52rpx'],
        'xl': ['40rpx', '56rpx'],
        '2xl': ['48rpx', '64rpx'],
        '3xl': ['56rpx', '72rpx'],
      },
      
      // 适配 uni-app 的边框
      borderWidth: {
        DEFAULT: '1px',
        '0': '0',
        '1': '1px',
        '2': '2px',
        '4': '4px',
      }
    },
    
    // 覆盖默认配置，使用 rpx 单位
    screens: false, // uni-app 中媒体查询有限制
  },
  
  plugins: [
    // 自定义插件，适配 uni-app
    function({ addUtilities, theme }) {
      const newUtilities = {
        // uni-app 常用工具类
        '.flex-center': {
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'center',
        },
        '.flex-between': {
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'space-between',
        },
        '.flex-col': {
          display: 'flex',
          'flex-direction': 'column',
        },
        '.flex-row': {
          display: 'flex',
          'flex-direction': 'row',
        },
        // 单行省略
        '.text-ellipsis': {
          overflow: 'hidden',
          'text-overflow': 'ellipsis',
          'white-space': 'nowrap',
        },
        // 多行省略
        '.text-ellipsis-2': {
          display: '-webkit-box',
          '-webkit-box-orient': 'vertical',
          '-webkit-line-clamp': '2',
          overflow: 'hidden',
        },
        '.text-ellipsis-3': {
          display: '-webkit-box',
          '-webkit-box-orient': 'vertical',
          '-webkit-line-clamp': '3',
          overflow: 'hidden',
        },
      }
      addUtilities(newUtilities)
    }
  ],
}