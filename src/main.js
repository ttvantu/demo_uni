import {
	createSSRApp
} from "vue";
import App from "./App.vue";

// 启用 Mock（开发环境）
// 使用条件编译，只在开发环境且 H5 平台加载 Mock
// #ifdef H5
// #ifndef VITE_BUILD
import './mock/index.js'
// #endif
// #endif

// 引入 Tailwind 样式
import './styles/tailwind.css'
import './styles/index.scss'

export function createApp() {
	const app = createSSRApp(App);
	return {
		app,
	};
}
