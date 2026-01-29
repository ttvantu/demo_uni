# 配置和请求工具使用说明

## 配置文件

配置文件位于 `src/static/config.json`，打包后可以修改此文件来更新配置。

### 配置文件格式

```json
{
    "api": {
        "baseUrl": "https://api.example.com",
        "timeout": 10000,
        "version": "v1"
    },
    "app": {
        "name": "uni-preset-vue",
        "version": "1.0.0"
    }
}
```

## 使用配置管理器

### 在组件中使用

```javascript
import configManager from '@/utils/config'

export default {
  async mounted() {
    // 确保配置已加载
    await configManager.loadConfig()
    
    // 获取配置值
    const baseUrl = configManager.get('api.baseUrl')
    const timeout = configManager.get('api.timeout', 5000) // 带默认值
    
    // 获取完整配置
    const allConfig = configManager.getAll()
    
    // 重新加载配置（清除缓存）
    await configManager.reload()
    
    // 更新配置（运行时）
    configManager.update({
      api: {
        baseUrl: 'https://new-api.example.com'
      }
    })
  }
}
```

### 在 App.vue 中全局访问

配置在 App.vue 中已初始化，可以通过以下方式访问：

```javascript
// 在组件中
this.$config.get('api.baseUrl')

// 在 H5 环境中
window.$config.get('api.baseUrl')
```

## 使用请求工具

### 基本使用

```javascript
import request from '@/utils/request'

export default {
  async mounted() {
    try {
      // GET 请求
      const data = await request.get('/api/users', { page: 1 })
      
      // POST 请求
      const result = await request.post('/api/login', {
        username: 'admin',
        password: '123456'
      })
      
      // PUT 请求
      await request.put('/api/users/1', { name: '新名称' })
      
      // DELETE 请求
      await request.delete('/api/users/1')
      
    } catch (error) {
      console.error('请求失败:', error)
    }
  }
}
```

### 自定义请求

```javascript
import request from '@/utils/request'

// 自定义请求选项
const result = await request.request({
  url: '/api/custom',
  method: 'POST',
  data: { key: 'value' },
  header: {
    'Custom-Header': 'value'
  },
  timeout: 5000
})
```

## 打包后修改配置

1. 找到打包后的 `static/config.json` 文件
2. 修改其中的配置值（如 API 地址）
3. 重新启动应用，配置会自动加载

注意：配置会被缓存到本地存储，如果需要强制重新加载，可以：
- 清除应用缓存
- 调用 `configManager.reload()` 方法

