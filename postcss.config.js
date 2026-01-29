module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    // 将 rem 转换为 rpx（uni-app 推荐单位）
    'postcss-rem-to-responsive-pixel': {
      rootValue: 32, // 1rem = 32rpx
      propList: ['*'],
      transformUnit: 'rpx'
    }
  }
}