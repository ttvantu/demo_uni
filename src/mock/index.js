/**
 * Mock 统一入口
 * 在 uni-app 中使用拦截 uni.request 的方式实现 Mock
 * 只在开发环境启用
 */
import { mockLogin } from './modules/user.js'

// Mock 配置
const MOCK_CONFIG = {
  enabled: process.env.NODE_ENV === 'development',
  delay: 300,
}

// 保存原始的 uni.request
const originalRequest = uni.request

// 获取 Mock 处理器
function getMockHandler(url, method) {
  // 登录接口
  if ((url.includes('/login') || url.endsWith('/login')) && method === 'POST') {
    return mockLogin
  }
  
  return null
}

// Mock 拦截器
function setupMock() {
  if (!MOCK_CONFIG.enabled) {
    console.log('Mock 已禁用')
    return
  }
  
  console.log('Mock 已启用')
  
  // 拦截 uni.request
  uni.request = function(options) {
    const { url, method = 'GET', data = {}, success, fail, complete } = options
    
    // 检查是否是需要 Mock 的接口
    const mockHandler = getMockHandler(url, method.toUpperCase())
    
    if (mockHandler) {
      // 模拟延迟
      setTimeout(() => {
        try {
          const response = mockHandler({
            url,
            method: method.toUpperCase(),
            body: data,
            data: data
          })
          
          // 构造 uni.request 的响应格式
          const mockResponse = {
            statusCode: response.code === 200 ? 200 : response.code || 500,
            data: response,
            header: {},
            cookies: []
          }
          
          if (success) {
            success(mockResponse)
          }
          if (complete) {
            complete(mockResponse)
          }
        } catch (error) {
          console.error('Mock 处理失败:', error)
          if (fail) {
            fail(error)
          }
          if (complete) {
            complete({ errMsg: error.message })
          }
        }
      }, MOCK_CONFIG.delay)
      
      return {
        abort: () => {}
      }
    } else {
      // 不是 Mock 接口，使用原始请求
      return originalRequest.call(uni, options)
    }
  }
}

// 只在开发环境初始化 Mock
if (MOCK_CONFIG.enabled) {
  setupMock()
}

export default {
  setupMock,
  MOCK_CONFIG
}

