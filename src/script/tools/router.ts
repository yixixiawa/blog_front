import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { useTokenStore } from "@/script/status/pinia";

// ============================================================
// 布局组件（不是页面，手动导入）
// ============================================================
import BacksidePage from "@/view/backside/backsidepage.vue";

// --- 前台页面：view 根目录下的 .vue（如 home.vue）---
const frontPages = import.meta.glob('@/view/*.vue') as Record<string, () => Promise<any>>

// --- 前台二级页面：view/second_router/*.vue（如 detail.vue、shipin.vue）---
const secondPages = import.meta.glob('@/view/second_router/*.vue') as Record<string, () => Promise<any>>

// --- 后台管理子页面：view/backside/components 里以 manage / manager 结尾的 .vue ---
const backsidePages = import.meta.glob('@/view/backside/components/*manage*.vue') as Record<string, () => Promise<any>>

// --- 登录页 ---
const loginPages = import.meta.glob('@/view/backside/login.vue') as Record<string, () => Promise<any>>

// ============================================================
// 路径 → 路由名 & URL 的映射规则
// ============================================================

/**
 * 从 glob 路径中提取文件名（不含扩展名）
 * 例: "/src/view/home.vue" → "home"
 *     "/src/view/backside/components/articlemanage.vue" → "articlemanage"
 */
function extractName(globPath: string): string {
    const fileName = globPath.split('/').pop() || ''
    return fileName.replace('.vue', '')
}

/**
 * 特殊路径映射表
 * key = 文件名（不含 .vue），value = 路由 path
 * 未在此表中的文件默认使用 /<文件名> 作为路径
 */
const pathOverrides: Record<string, string> = {
    home: '/',
    detail: '/detail/:id',
}

// ============================================================
// 生成前台路由
// ============================================================
function buildFrontRoutes(): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []

    // 根目录页面（home.vue 等）
    for (const [globPath, loader] of Object.entries(frontPages)) {
        const name = extractName(globPath)
        routes.push({
            path: pathOverrides[name] ?? `/${name}`,
            name,
            component: loader,
        })
    }

    // second_router 目录页面（detail.vue、shipin.vue 等）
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
]

console.log('[Router] 已注册路由：', routes.map(r => r.path))

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to, _from, next) => {
    const tokenStore = useTokenStore();

    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (tokenStore.token) {
            next();
        } else {
            next({ name: 'login' });
        }
    } else {
        next();
    }
});

export default router;