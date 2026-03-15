import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { useTokenStore } from "@/script/status/pinia";
import { ElMessage } from "element-plus";
import BacksidePage from "@/view/backside/backsidepage.vue";
import OAuthCallback from "@/view/backside/oauthCallback.vue";

// --- 前台页面：view 根目录下的 .vue（如 home.vue）---
const frontPages = import.meta.glob('@/view/*.vue') as Record<string, () => Promise<any>>

const secondPages = import.meta.glob('@/view/second_router/*.vue') as Record<string, () => Promise<any>>

const backsidePages = import.meta.glob('@/view/backside/components/*manage*.vue') as Record<string, () => Promise<any>>

const loginPages = import.meta.glob('@/view/backside/login.vue') as Record<string, () => Promise<any>>

function extractName(globPath: string): string {
    const fileName = globPath.split('/').pop() || ''
    return fileName.replace('.vue', '')
}

const pathOverrides: Record<string, string> = {
    home: '/',
    detail: '/detail/:id',
}

function buildFrontRoutes(): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []

    for (const [globPath, loader] of Object.entries(frontPages)) {
        const name = extractName(globPath)
        routes.push({
            path: pathOverrides[name] ?? `/${name}`,
            name,
            component: loader,
        })
    }

    for (const [globPath, loader] of Object.entries(secondPages)) {
        const name = extractName(globPath)
        routes.push({
            path: pathOverrides[name] ?? `/${name}`,
            name,
            component: loader,
        })
    }

    return routes
}

function buildBacksideRoutes(): RouteRecordRaw[] {
    const children: RouteRecordRaw[] = []

    for (const [globPath, loader] of Object.entries(backsidePages)) {
        const name = extractName(globPath)
        children.push({
            path: name,          // 相对路径，例如 "articlemanage"
            name,
            component: loader,
        })
    }

    // 后台布局（带侧栏 + header 的父路由）
    const backsideRoute: RouteRecordRaw = {
        path: '/backside',
        name: 'backside',
        component: BacksidePage,
        redirect: '/backside/articlemanage',
        meta: { requiresAuth: true },
        children,
    }

    return [backsideRoute]
}

function buildLoginRoute(): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []
    for (const [, loader] of Object.entries(loginPages)) {
        routes.push({
            path: '/login',
            name: 'login',
            component: loader,
        })
    }
    return routes
}

const routes: RouteRecordRaw[] = [
    ...buildFrontRoutes(),      // 前台公开页面
    ...buildLoginRoute(),       // 登录页
    ...buildBacksideRoutes(),   // 后台管理（需要鉴权）
    {
        path: '/oauth-callback',
        name: 'oauth-callback',
        component: OAuthCallback,
    },
]

console.log('[Router] 已注册路由：', routes.map(r => r.path))

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to, _from, next) => {
    const tokenStore = useTokenStore();

    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (!tokenStore.token) {
            // 未登录 → 跳转登录页
            next({ name: 'login' });
        } else if (!tokenStore.isAdmin) {
            // 已登录但不是管理员 → 跳转首页并提示
            ElMessage.warning('暂无权限')
            next({ path: '/' });
        } else {
            next();
        }
    } else {
        next();
    }
});

export default router;