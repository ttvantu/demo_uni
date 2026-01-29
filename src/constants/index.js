/**
 * ===========
 * 常量定义
 * ===========
 */

// HTTP状态码
export const HTTP_STATUS = {
  SUCCESS: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503
}

// 业务状态码
export const BUSINESS_CODE = {
  SUCCESS: 0,
  ERROR: 1,
  TOKEN_EXPIRED: 1001,
  TOKEN_INVALID: 1002,
  ACCOUNT_EXCEPTION: 1003
}

// 存储键名
export const STORAGE_KEY = {
  TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_INFO: 'user_info',
  THEME: 'theme',
  LANGUAGE: 'language'
}

// 页面路径
export const PAGE_PATH = {
  LOGIN: '/pages/login/login',
  HOME: '/pages/index/index'
}

// 其他常量
export const sex_type = {
  MALE: 1,
  FEMALE: 2
}


