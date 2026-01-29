<template>
    <view class="min-h-screen p-4" :class="currentTheme === 'dark' ? 'dark' : 'light'" :style="getThemeStyle()">
        <view @click="toIndex()" class="" hover-class="none" hover-stop-propagation="false">
            返回
        </view>
        <view class="mb-4">
            <text class="text-2xl font-bold text-text-primary">配置管理</text>
        </view>

        <!-- 配置编辑区域 -->
        <view class="bg-gray-100 rounded-lg p-4 mb-4">
            <view class="mb-4">
                <text class="text-lg font-semibold text-black">当前配置</text>
            </view>

            <view class="mb-4">
                <textarea v-model="configText" class="w-full p-3 border border-gray-300 rounded-lg font-mono text-sm"
                    :style="{ minHeight: '400px', backgroundColor: 'var(--color-bg-primary)' }" placeholder="配置内容" />
            </view>

            <view class="flex gap-2">
                <button class="flex-1 p-3 bg-primary text-white rounded-lg" @click="saveConfig" :disabled="loading">
                    {{ loading ? '保存中...' : '保存配置' }}
                </button>
                <button class="flex-1 p-3 bg-secondary text-white rounded-lg" @click="reloadConfig" :disabled="loading">
                    重新加载
                </button>
            </view>
        </view>

        <!-- 配置项编辑 -->
        <view class="bg-gray-100 rounded-lg p-4 mb-4">
            <view class="mb-4">
                <text class="text-lg font-semibold text-black">快速编辑</text>
            </view>

            <!-- API 配置 -->
            <view class="mb-4">
                <text class="text-sm text-text-secondary mb-2 block">API 基础地址</text>
                <input v-model="configForm.api.baseUrl"
                    class="w-full p-3 border border-red-300 rounded-lg bg-orange-500"
                    placeholder="https://api.example.com" />
            </view>

            <view class="mb-4">
                <text class="text-sm text-text-secondary mb-2 block">API 超时时间（毫秒）</text>
                <input v-model.number="configForm.api.timeout" type="number"
                    class="w-full p-3 border border-red-300 rounded-lg bg-orange-500" placeholder="10000" />
            </view>

            <view class="mb-4">
                <text class="text-sm text-text-secondary mb-2 block">API 版本</text>
                <input v-model="configForm.api.version"
                    class="w-full p-3 border border-red-300 rounded-lg bg-orange-500" placeholder="v1" />
            </view>

            <!-- 应用配置 -->
            <view class="mb-4">
                <text class="text-sm text-text-secondary mb-2 block">应用名称</text>
                <input v-model="configForm.app.name" class="w-full p-3 border border-red-300 rounded-lg bg-orange-500"
                    placeholder="uni-preset-vue" />
            </view>

            <view class="mb-4">
                <text class="text-sm text-text-secondary mb-2 block">应用版本</text>
                <input v-model="configForm.app.version"
                    class="w-full p-3 border border-red-300 rounded-lg bg-orange-500" placeholder="1.0.0" />
            </view>

            <!-- 主题配置 -->
            <view class="mb-4">
                <text class="text-sm text-text-secondary mb-2 block">默认主题</text>
                <picker :value="themeIndex" :range="themeOptions" @change="onThemeChange">
                    <view class="p-3 border border-gray-300 rounded-lg">
                        {{ configForm.theme.name }}
                    </view>
                </picker>
            </view>

            <button class="w-full p-3 bg-primary text-white rounded-lg" @click="saveFormConfig" :disabled="loading">
                保存快速配置
            </button>
        </view>

        <!-- 操作提示 -->
        <view class="bg-warning/10 border border-warning rounded-lg p-4 mb-4">
            <text class="text-sm text-warning">
                💡 提示：配置保存后会立即生效，但不会修改 static/config.json 文件。
                如需永久保存，请下载配置文件并手动替换 static/config.json
            </text>
        </view>

        <!-- 导出配置 -->
        <view class="bg-gray-100 rounded-lg p-4">
            <button class="w-full p-3 bg-success text-white rounded-lg mb-2" @click="exportConfig">
                导出配置文件
            </button>
            <button class="w-full p-3 bg-error text-white rounded-lg" @click="resetConfig">
                重置为默认配置
            </button>
        </view>

        <!-- 消息提示 -->
        <view v-if="message" class="fixed bottom-4 left-4 right-4 p-4 rounded-lg"
            :class="messageType === 'success' ? 'bg-success' : 'bg-error'">
            <text class="text-white">{{ message }}</text>
        </view>
    </view>
</template>

<script setup>
import { ref, onMounted, watch, computed, onUnmounted } from 'vue'
import configManager from '@/utils/config'

const configText = ref('')
const currentTheme = ref('light')

// 配置页面保持自己的样式，不随主题变化
const getThemeStyle = () => {
  return {}
}

// 监听主题变化事件
const handleThemeChange = (theme) => {
  console.log('配置页收到主题变化:', theme)
  currentTheme.value = theme
}
const loading = ref(false)
const message = ref('')
const messageType = ref('success')
const themeIndex = ref(0)
const themeOptions = ['light', 'dark']

const configForm = ref({
    api: {
        baseUrl: '',
        timeout: 10000,
        version: 'v1'
    },
    app: {
        name: '',
        version: '1.0.0'
    },
    theme: {
        name: 'light'
    }
})

const toIndex = () => {
    uni.navigateTo({
        url: '/pages/index/index'
    })
}

// 显示消息
const showMessage = (text, type = 'success') => {
    message.value = text
    messageType.value = type
    setTimeout(() => {
        message.value = ''
    }, 3000)
}

// 加载配置
const loadConfig = async () => {
    try {
        await configManager.reload()
        const config = configManager.getAll()

        // 更新表单
        configForm.value = {
            api: {
                baseUrl: config.api?.baseUrl || '',
                timeout: config.api?.timeout || 10000,
                version: config.api?.version || 'v1'
            },
            app: {
                name: config.app?.name || '',
                version: config.app?.version || '1.0.0'
            },
            theme: {
                name: config.theme?.name || 'light'
            }
        }

        // 更新主题选择器索引
        themeIndex.value = themeOptions.indexOf(configForm.value.theme.name)
        if (themeIndex.value === -1) themeIndex.value = 0

        // 更新文本
        configText.value = JSON.stringify(config, null, 2)

        showMessage('配置加载成功')
    } catch (error) {
        console.error('加载配置失败:', error)
        showMessage('加载配置失败', 'error')
    }
}

// 保存配置（从文本）
const saveConfig = async () => {
    loading.value = true
    try {
        const config = JSON.parse(configText.value)
        // 确保配置已加载
        await configManager.loadConfig()
        // 更新配置（会保存到本地存储）
        configManager.update(config)

        // 获取更新后的配置
        const updatedConfig = configManager.getAll()

        // 如果主题发生变化，触发主题更新
        if (config.theme && config.theme.name) {
            applyTheme(config.theme.name)
        }

        // 更新显示
        configText.value = JSON.stringify(updatedConfig, null, 2)
        // 更新表单
        if (updatedConfig.api) {
            configForm.value.api = { ...updatedConfig.api }
        }
        if (updatedConfig.app) {
            configForm.value.app = { ...updatedConfig.app }
        }
        if (updatedConfig.theme) {
            configForm.value.theme = { ...updatedConfig.theme }
            themeIndex.value = themeOptions.indexOf(updatedConfig.theme.name)
            if (themeIndex.value === -1) themeIndex.value = 0
        }

        showMessage('配置保存成功')
    } catch (error) {
        console.error('保存配置失败:', error)
        if (error instanceof SyntaxError) {
            showMessage('配置格式错误，请检查 JSON 格式', 'error')
        } else {
            showMessage('保存配置失败: ' + error.message, 'error')
        }
    } finally {
        loading.value = false
    }
}

// 保存表单配置
const saveFormConfig = async () => {
    loading.value = true
    try {
        // 确保配置已加载
        await configManager.loadConfig()

        const config = {
            api: { ...configForm.value.api },
            app: { ...configForm.value.app },
            theme: { ...configForm.value.theme }
        }

        // 更新配置（会保存到本地存储）
        configManager.update(config)

        // 在 app 端，不需要 reload，因为 update 已经保存到本地存储
        // 在 H5 端，reload 会从文件重新加载，但我们已经更新了本地存储
        // 所以直接使用更新后的配置即可
        const updatedConfig = configManager.getAll()

        // 如果主题发生变化，触发主题更新
        if (config.theme && config.theme.name) {
            applyTheme(config.theme.name)
        }

        // 更新文本显示
        configText.value = JSON.stringify(updatedConfig, null, 2)

        showMessage('配置保存成功')
    } catch (error) {
        console.error('保存配置失败:', error)
        showMessage('保存配置失败: ' + error.message, 'error')
    } finally {
        loading.value = false
    }
}

// 应用主题
const applyTheme = (theme) => {
    console.log('配置页应用主题:', theme)
    currentTheme.value = theme
    
    // 通过全局事件通知 App.vue 更新主题
    uni.$emit('theme-change', theme)

    // 同时保存到本地存储（与 App.vue 的逻辑保持一致）
    const appName = configManager.get('app.name') || 'app'
    uni.setStorageSync(`${appName}_theme`, theme)

    // 在 H5 环境下，直接更新 document
    // #ifdef H5
    if (typeof document !== 'undefined') {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }
    // #endif
    
    // 在 App 端，强制触发视图更新
    // #ifdef APP-PLUS
    uni.$emit('app-theme-change', theme)
    // #endif
}

// 重新加载配置
const reloadConfig = async () => {
    loading.value = true
    try {
        await loadConfig()
    } finally {
        loading.value = false
    }
}

// 主题改变
const onThemeChange = (e) => {
    themeIndex.value = e.detail.value
    configForm.value.theme.name = themeOptions[themeIndex.value]
}

// 导出配置
const exportConfig = () => {
    try {
        const config = configManager.getAll()
        const jsonStr = JSON.stringify(config, null, 2)

        // #ifdef H5
        if (typeof document !== 'undefined') {
            const blob = new Blob([jsonStr], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'config.json'
            a.click()
            URL.revokeObjectURL(url)
            showMessage('配置文件已下载')
        } else {
            // 降级方案：复制到剪贴板
            uni.setClipboardData({
                data: jsonStr,
                success: () => {
                    showMessage('配置已复制到剪贴板')
                }
            })
        }
        // #endif

        // #ifndef H5
        // App 端提示用户手动保存
        uni.setClipboardData({
            data: jsonStr,
            success: () => {
                uni.showModal({
                    title: '提示',
                    content: '配置已复制到剪贴板，请手动保存到 static/config.json',
                    showCancel: false
                })
            }
        })
        // #endif
    } catch (error) {
        console.error('导出配置失败:', error)
        showMessage('导出配置失败', 'error')
    }
}

// 重置配置
const resetConfig = () => {
    uni.showModal({
        title: '确认重置',
        content: '确定要重置为默认配置吗？',
        success: (res) => {
            if (res.confirm) {
                const defaultConfig = {
                    api: {
                        baseUrl: 'https://api.example.com',
                        timeout: 10000,
                        version: 'v1'
                    },
                    app: {
                        name: 'uni-preset-vue',
                        version: '1.0.0'
                    },
                    theme: {
                        name: 'light'
                    }
                }

                configManager.update(defaultConfig)
                loadConfig()
                showMessage('配置已重置')
            }
        }
    })
}

// 监听配置文本变化，实时验证 JSON 格式
watch(configText, (newVal) => {
    try {
        JSON.parse(newVal)
        // JSON 格式正确，可以保存
    } catch (e) {
        // JSON 格式错误，但不阻止用户继续编辑
    }
})

onMounted(() => {
    loadConfig()
    
    // 初始化主题
    const appName = configManager.get('app.name') || 'app'
    const savedTheme = uni.getStorageSync(`${appName}_theme`) || 'light'
    currentTheme.value = savedTheme
    
    // 监听主题变化事件
    uni.$on('theme-change', handleThemeChange)
    // #ifdef APP-PLUS
    uni.$on('app-theme-change', handleThemeChange)
    // #endif
})

onUnmounted(() => {
    uni.$off('theme-change', handleThemeChange)
    // #ifdef APP-PLUS
    uni.$off('app-theme-change', handleThemeChange)
    // #endif
})
</script>

<style lang="scss" scoped>
textarea {
    font-family: 'Courier New', monospace;
    resize: none;
}

input {
    height: 40px;
    background: red;
    color: white !important;
}
</style>
