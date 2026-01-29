/**
 * 用户相关 API
 */
import request from '@/utils/request'

export const userApi = {
  // 登录
  login(data) {
    return request.post('/login', data)
  },
  
  // 获取用户信息
  getUserInfo() {
    return request.get('/users/info')
  },
  
  // 获取用户列表
  getUserList(params) {
    return request.get('/users', params)
  },
  
  // 更新用户信息
  updateUser(id, data) {
    return request.put(`/users/${id}`, data)
  },
  
  // 删除用户
  deleteUser(id) {
    return request.delete(`/users/${id}`)
  }
}

export default userApi

