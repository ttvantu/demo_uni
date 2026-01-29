/**
 * 请求工具
 * 基于 uni.request 封装，自动使用配置中的 API 地址
 */
import configManager from './config'

class Request {
  constructor() {
    this.baseURL = ''
    this.timeout = 10000
    this.init()
  }

  /**
   * 初始化请求配置
   */
  async init() {
    await configManager.loadConfig()
    this.baseURL = configManager.get('api.baseUrl', 'https://api.example.com')
    this.timeout = configManager.get('api.timeout', 10000)
  }

  /**
   * 发送请求
   * @param {Object} options - 请求选项
   * @returns {Promise}
   */
  async request(options = {}) {
    // 确保配置已加载
    if (!this.baseURL) {
      await this.init()
    }

    const {
      url,
      method = 'GET',
      data = {},
      header = {},
      timeout = this.timeout,
      ...otherOptions
    } = options

    // 构建完整 URL
    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`

    // 默认请求头
    const defaultHeader = {
      'Content-Type': 'application/json',
      ...header
    }

    // 可以在这里添加 token 等认证信息
    // const token = uni.getStorageSync('token')
    // if (token) {
    //   defaultHeader['Authorization'] = `Bearer ${token}`
    // }

    return new Promise((resolve, reject) => {
      uni.request({
        url: fullUrl,
        method: method.toUpperCase(),
        data,
        header: defaultHeader,
        timeout,
        ...otherOptions,
        success: (res) => {
          // 可以根据业务需求处理响应
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            // 处理错误响应
            this.handleError(res)
            reject(res)
          }
        },
        fail: (error) => {
          console.error('请求失败:', error)
          reject(error)
        }
      })
    })
  }

  /**
   * 处理错误
   * @param {Object} res - 响应对象
   */
  handleError(res) {
    // 可以根据状态码处理不同的错误
    switch (res.statusCode) {
      case 401:
        // 未授权，可以跳转到登录页
        console.warn('未授权，请重新登录')
        // uni.reLaunch({ url: '/pages/login/login' })
        break
      case 403:
        console.warn('没有权限')
        break
      case 404:
        console.warn('请求的资源不存在')
        break
      case 500:
        console.warn('服务器错误')
        break
      default:
        console.warn(`请求失败: ${res.statusCode}`)
    }
  }

  /**
   * GET 请求
   * @param {string} url - 请求地址
   * @param {Object} params - 请求参数
   * @param {Object} options - 其他选项
   * @returns {Promise}
   */
  get(url, params = {}, options = {}) {
    return this.request({
      url,
      method: 'GET',
      data: params,
      ...options
    })
  }

  /**
   * POST 请求
   * @param {string} url - 请求地址
   * @param {Object} data - 请求数据
   * @param {Object} options - 其他选项
   * @returns {Promise}
   */
  post(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'POST',
      data,
      ...options
    })
  }

  /**
   * PUT 请求
   * @param {string} url - 请求地址
   * @param {Object} data - 请求数据
   * @param {Object} options - 其他选项
   * @returns {Promise}
   */
  put(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'PUT',
      data,
      ...options
    })
  }

  /**
   * DELETE 请求
   * @param {string} url - 请求地址
   * @param {Object} params - 请求参数
   * @param {Object} options - 其他选项
   * @returns {Promise}
   */
  delete(url, params = {}, options = {}) {
    return this.request({
      url,
      method: 'DELETE',
      data: params,
      ...options
    })
  }
}

// 创建单例
const request = new Request()

export default request

