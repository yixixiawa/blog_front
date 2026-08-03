import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { useTokenStore } from "@/script/status/pinia";
import { ElMessage } from "element-plus";
import BacksidePage from "@/view/backside/backsidepage.vue";
import OAuthCallback from "@/view/backside/oauthCallback.vue";
import TestingPage from "@/view/components/testingpage.vue";

const frontPages = import.meta.glob('@/view/*.vue') as Record<string, () => Promise<any>>

const secondPages = import.meta.glob('@/view/second_router/*.vue') as Record<string, () => Promise<any>>

const backsidePages = import.meta.glob('@/view/backside/**/*manage*.vue') as Record<string, () => Promise<any>>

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

    // 手动定义后台页面的 meta 信息
    const metaInfo: Record<string, { label: string; icon: string; sortOrder?: number }> = {
        articlemanage: { label: '文章管理', icon: 'Document', sortOrder: 1 },
        tagmanage: { label: '标签管理', icon: 'Collection', sortOrder: 2 },
        imgmanage: { label: '图片管理', icon: 'Picture', sortOrder: 3 },
        usermanager: { label: '用户管理', icon: 'User', sortOrder: 4 },
        oauthmanager: { label: '第三方登录', icon: 'Share', sortOrder: 5 },
    }

    for (const [globPath, loader] of Object.entries(backsidePages)) {
        const name = extractName(globPath)
        const meta = metaInfo[name] || { label: name, icon: 'Document' }
        children.push({
            path: name,          // 相对路径，例如 "articlemanage"
            name,
            component: loader,
            meta,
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
        path: '/testingpage',
        name: 'testingpage',
        component: TestingPage,
        meta: { hidden: true },
    },
    {
        path: '/oauth-callback',
        name: 'oauth-callback',
        component: OAuthCallback,
        meta: { hidden: true },
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to, _from, next) => {
    const tokenStore = useTokenStore();

    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (!tokenStore.token) {
            // 未登录 → 跳转登录页
            next({ path : '/login' });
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