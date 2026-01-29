/**
 * Mock 工具函数
 */

// 创建成功响应
export function createResponse(data, message = 'success', code = 200) {
  return {
    code,
    message,
    data,
    timestamp: Date.now()
  }
}

// 创建错误响应
export function createErrorResponse(message = 'error', code = 500, data = null) {
  return {
    code,
    message,
    data,
    timestamp: Date.now()
  }
}

