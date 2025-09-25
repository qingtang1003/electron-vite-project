import { createRouter, createWebHistory, createWebHashHistory, RouteRecordRaw } from 'vue-router'
import Main from '../views/main/index.vue'
import Test from '../views/test/index.vue'
import Home from '../views/index.vue'

// 定义路由元信息类型
interface RouteMeta {
    title: string
    keepAlive?: boolean
    requiresAuth?: boolean
}

// 使用 TypeScript 扩展 RouteRecordRaw 以包含 meta 类型
interface AppRouteRecordRaw extends Omit<RouteRecordRaw, 'meta'> {
    meta?: RouteMeta
}

// 定义路由配置
const routes: AppRouteRecordRaw[] = [
    {
        path: '/',
        name: 'Home',
        component: Home,
        meta: {
            title: '首页 - 我的应用',
            keepAlive: true
        }
    },
    {
        path: '/main',
        name: 'Main',
        component: Main,
        meta: {
            title: '首页 - 聊天',
            keepAlive: true
        },
        children: [
            {
                path: 'chat',
                name: 'Chat',
                component: () => import('@/views/chat/index.vue'),
                meta: {
                    title: '首页 - 聊天',
                    keepAlive: true
                },
            },
            {
                path: 'contract',
                name: 'Contract',
                component: () => import('@/views/contract/index.vue'),
                meta: {
                    title: '首页 - 联系人',
                    keepAlive: true
                },
            },
            {
                path: 'group',
                name: 'Group',
                component: () => import('@/views/group/index.vue'),
                meta: {
                    title: '首页 - 群组',
                    keepAlive: true
                },
            },
            {
                path: 'collect',
                name: 'Collect',
                component: () => import('@/views/collect/index.vue'),
                meta: {
                    title: '首页 - 收藏',
                    keepAlive: true
                },
            }
        ]
    },
]

// 创建路由实例
const router = createRouter({
    history: createWebHashHistory(),
    routes
})

// 添加全局路由守卫（可选）
router.beforeEach((to, from, next) => {
    // 设置页面标题
    if (to.meta?.title) {
        document.title = to.meta.title as string
    }

    // 可以添加其他全局路由逻辑
    next()
})

export default router
