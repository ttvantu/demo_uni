<template>
    <view class="p-4">
        <view @click="toIndex()" class="" hover-class="none" hover-stop-propagation="false">
            返回
        </view>
        <view class="text-2xl font-bold mb-6 text-center">登录</view>
        <view class="mb-4">
            <input class="w-full  p-3 border border-gray-300 rounded-lg" type="text" v-model="username"
                placeholder="请输入用户名" />
        </view>
        <view class="mb-4">
            <input class="w-full p-3 border border-gray-300 rounded-lg" type="password" v-model="password"
                placeholder="请输入密码" />
        </view>
        <button class="w-full p-3 bg-primary text-white rounded-lg mb-4" @click="handleLogin" :disabled="loading">
            {{ loading ? '登录中...' : '登录' }}
        </button>
        <view class="text-sm text-text-secondary text-center mb-2">
            <text>测试账号：</text>
        </view>
        <view class="text-xs text-text-tertiary text-center">
            <text>admin/123456 | user/123456 | test/123456</text>
        </view>
        <view v-if="error" class="mt-4 p-3 bg-error text-white rounded-lg text-center">
            {{ error }}
        </view>
    </view>
</template>
<script setup>
import { ref } from 'vue'
import { userApi } from '@/api/modules/user'

const username = ref('admin')
const password = ref('123456')
const loading = ref(false)
const error = ref('')

const toIndex = () => {
    uni.navigateTo({
        url: '/pages/index/index'
    })
}

const handleLogin = async () => {
    if (!username.value || !password.value) {
        error.value = '请输入用户名和密码'
        uni.showToast({
            title: '请输入用户名和密码',
            icon: 'none'
        })
        return
    }

    loading.value = true
    error.value = ''

    try {
        const result = await userApi.login({
            username: username.value,
            password: password.value
        })

        console.log('登录成功:', result)

        // 保存 token 和用户信息
        if (result.token) {
            uni.setStorageSync('token', result.token)
        }
        if (result.userInfo) {
            uni.setStorageSync('userInfo', result.userInfo)
        }

        // 提示成功
        uni.showToast({
            title: '登录成功',
            icon: 'success'
        })

        // 跳转到首页
        setTimeout(() => {
            uni.navigateTo({
                url: '/pages/index/index'
            })
        }, 1500)

    } catch (err) {
        console.error('登录失败:', err)
        error.value = err.message || '登录失败，请检查用户名和密码'
        uni.showToast({
            title: error.value,
            icon: 'none'
        })
    } finally {
        loading.value = false
    }
}
</script>
<style lang="scss" scoped>
input {
    height: 40px;
    background: red;
}
</style>
