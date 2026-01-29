/**
 * 用户相关 Mock 接口
 */
import Mock from 'mockjs'
import { createResponse, createErrorResponse } from '../utils'

// 用户登录 Mock
export function mockLogin(config) {
  const body = typeof config.body === 'string' ? JSON.parse(config.body) : config.body
  const { username, password } = body || {}
  
  // 测试账号配置
  const testUsers = {
    'admin': { 
      password: '123456', 
      nickname: '管理员', 
      roles: ['admin'], 
      permissions: ['*:*:*'] 
    },
    'user': { 
      password: '123456', 
      nickname: '普通用户', 
      roles: ['user'], 
      permissions: ['user:read'] 
    },
    'test': { 
      password: '123456', 
      nickname: '测试用户', 
      roles: ['test'], 
      permissions: ['test:read'] 
    }
  }
  
  const user = testUsers[username]
  
  if (user && user.password === password) {
    return createResponse({
      token: Mock.mock('@guid'),
      userInfo: {
        id: Mock.mock('@id'),
        username: username,
        nickname: user.nickname,
        avatar: Mock.Random.image('100x100', '#4A90E2', '#FFF', username),
        email: Mock.mock('@email'),
        phone: Mock.mock(/^1[34578]\d{9}$/),
        roles: user.roles,
        permissions: user.permissions,
        createTime: Mock.mock('@datetime')
      }
    })
  } else {
    return createErrorResponse('用户名或密码错误', 401)
  }
}

