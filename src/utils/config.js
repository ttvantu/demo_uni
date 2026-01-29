/**
 * 配置管理工具
 * 支持动态读取配置文件，打包后可以修改 static/config.json 来更新配置
 */

class ConfigManager {
  constructor() {
    this.config = null
    this.loading = false
    this.loadPromise = null
  }

  /**
   * 获取配置文件路径
   * @returns {string}
   */
  getConfigPath() {
    // #ifdef H5
    // H5 环境：使用相对路径或绝对路径
    return '/static/config.json'
    // #endif
    
    // #ifndef H5
    // 非 H5 环境：uni-app 会自动处理 static 目录
    return '/static/config.json'
    // #endif
  }

  /**
   * 加载配置文件
   * @param {string} configPath - 配置文件路径，默认自动获取
   * @returns {Promise<Object>}
   */
  async loadConfig(configPath = null) {
    if (!configPath) {
      configPath = this.getConfigPath()
    }
    // 如果正在加载，返回同一个 Promise
    if (this.loading && this.loadPromise) {
      return this.loadPromise
    }

    // 如果已经加载过，直接返回
    if (this.config) {
      return this.config
    }

    this.loading = true
    this.loadPromise = new Promise((resolve, reject) => {
      // #ifndef H5
      // App 端：只使用本地存储，不尝试读取文件（因为会失败）
      const defaultAppName = 'app'
      
      // 尝试从本地存储读取配置
      let cachedConfig = uni.getStorageSync(defaultAppName + '_app_config')
      
      // 如果本地存储有配置，直接使用
      if (cachedConfig) {
        try {
          const parsedConfig = JSON.parse(cachedConfig)
          this.config = parsedConfig
          this.loading = false
          console.log('App端：从本地存储加载配置成功:', this.config)
          resolve(this.config)
          return
        } catch (e) {
          console.warn('解析本地存储配置失败:', e)
        }
      }
      
      // 如果本地存储没有，使用默认配置并保存
      this.config = this.getDefaultConfig()
      const appName = this.config.app?.name || defaultAppName
      uni.setStorageSync(appName + '_app_config', JSON.stringify(this.config))
      this.loading = false
      console.log('App端：使用默认配置并保存到本地存储:', this.config)
      resolve(this.config)
      // #endif
      
      // #ifdef H5
      // H5 环境：先检查本地存储，再从文件加载
      const appName = this.get('app.name') || 'app'
      const cachedConfig = uni.getStorageSync(appName + '_app_config')
      if (cachedConfig) {
        try {
          this.config = JSON.parse(cachedConfig)
          this.loading = false
          console.log('使用缓存的配置:', this.config)
          resolve(this.config)
          return
        } catch (e) {
          console.warn('解析缓存配置失败:', e)
        }
      }

      // 从文件加载配置
      fetch(configPath)
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }
          return response.json()
        })
        .then(data => {
          this.config = data
          const appName = data.app?.name || 'app'
          // 缓存配置到本地存储
          uni.setStorageSync(appName + '_app_config', JSON.stringify(data))
          this.loading = false
          console.log('配置加载成功:', this.config)
          resolve(this.config)
        })
        .catch(error => {
          console.error('加载配置失败:', error)
          // 使用默认配置
          this.config = this.getDefaultConfig()
          this.loading = false
          resolve(this.config)
        })
      // #endif
    })

    return this.loadPromise
  }

  /**
   * 获取默认配置
   * @returns {Object}
   */
  getDefaultConfig() {
    return {
      api: {
        baseUrl: 'https://api.example.com',
        timeout: 10000,
        version: 'v1'
      },
      app: {
        name: 'uni-preset-vue',
        version: '1.0.0'
      }
    }
  }

  /**
   * 获取配置值
   * @param {string} key - 配置键，支持点号分隔的路径，如 'api.baseUrl'
   * @param {any} defaultValue - 默认值
   * @returns {any}
   */
  get(key, defaultValue = null) {
    if (!this.config) {
      console.warn('配置未加载，返回默认值')
      return defaultValue
    }

    const keys = key.split('.')
    let value = this.config

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        return defaultValue
      }
    }

    return value !== undefined ? value : defaultValue
  }

  /**
   * 获取完整配置
   * @returns {Object}
   */
  getAll() {
    return this.config || this.getDefaultConfig()
  }

  /**
   * 重新加载配置
   * @param {string} configPath - 配置文件路径，默认自动获取
   * @returns {Promise<Object>}
   */
  async reload(configPath = null) {
    const appName = this.get('app.name')
    // 清除缓存
    uni.removeStorageSync(appName + '_app_config')
    this.config = null
    this.loadPromise = null
    this.loading = false
    return this.loadConfig(configPath)
  }

  /**
   * 深度合并对象
   * @param {Object} target - 目标对象
   * @param {Object} source - 源对象
   * @returns {Object}
   */
  deepMerge(target, source) {
    const output = { ...target }
    if (this.isObject(target) && this.isObject(source)) {
      Object.keys(source).forEach(key => {
        if (this.isObject(source[key])) {
          if (!(key in target)) {
            Object.assign(output, { [key]: source[key] })
          } else {
            output[key] = this.deepMerge(target[key], source[key])
          }
        } else {
          Object.assign(output, { [key]: source[key] })
        }
      })
    }
    return output
  }

  /**
   * 判断是否为对象
   * @param {any} item - 待判断的值
   * @returns {boolean}
   */
  isObject(item) {
    return item && typeof item === 'object' && !Array.isArray(item)
  }

  /**
   * 更新配置（运行时）
   * @param {Object} newConfig - 新的配置对象
   */
  update(newConfig) {
    if (!this.config) {
      this.config = this.getDefaultConfig()
    }
    // 深度合并配置
    this.config = this.deepMerge(this.config, newConfig)
    // 更新缓存
    const appName = this.config?.app?.name || 'app'
    uni.setStorageSync(appName + '_app_config', JSON.stringify(this.config))
    console.log('配置已更新:', this.config)
  }
}

// 创建单例
const configManager = new ConfigManager()

export default configManager

