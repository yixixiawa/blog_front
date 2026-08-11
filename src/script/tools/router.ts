import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { useTokenStore } from "@/script/status/pinia.ts";
import { ElMessage } from "element-plus";
import BacksidePage from "@/view/backside/backsidepage.vue";
import OAuthCallback from "@/view/backside/oauthCallback.vue";
import TestingPage from "@/view/components/testingpage.vue";

const frontPages = import.meta.glob('../../view/*.vue') as Record<string, () => Promise<any>>
const secondPages = import.meta.glob('../../view/second_router/*.vue') as Record<string, () => Promise<any>>
const backsidePages = import.meta.glob('../../view/backside/**/*manage*.vue') as Record<string, () => Promise<any>>
const loginPages = import.meta.glob('../../view/backside/login.vue') as Record<string, () => Promise<any>>

function extractName(globPath: string): string {
    const fileName = globPath.split('/').pop() || ''
    return fileName.replace('.vue', '')
}

const pathOverrides: Record<string, string> = {
    home: '/',
    detail: '/detail/:id',
}

// ========== 📝 在这里添加你博客的页面标题 ==========
const titleMap: Record<string, string> = {
    // 前台页面（根据你的实际页面修改）
    home: '首页 - 个人博客',
    about: '关于我',
    archive: '文章归档',
    detail: '文章详情',
    
    // 后台管理页面
    articlemanage: '文章管理',
    tagmanage: '标签管理',
    imgmanage: '图片管理',
    usermanager: '用户管理',
    oauthmanager: '第三方登录管理',
    
    // 特殊页面
    login: '登录',
    testingpage: '测试页',
    'oauth-callback': 'OAuth 回调中...',
}

// 后台菜单配置
const metaInfo: Record<string, { label: string; icon: string; sortOrder?: number }> = {
    articlemanage: { label: '文章管理', icon: 'Document', sortOrder: 1 },
    tagmanage: { label: '标签管理', icon: 'Collection', sortOrder: 2 },
    imgmanage: { label: '图片管理', icon: 'Picture', sortOrder: 3 },
    usermanager: { label: '用户管理', icon: 'User', sortOrder: 4 },
    oauthmanager: { label: '第三方登录', icon: 'Share', sortOrder: 5 },
}

function getPageTitle(routeName: string | symbol | undefined): string {
    if (!routeName) return '个人博客'
    const name = String(routeName)
    return titleMap[name] || name
}

function buildFrontRoutes(): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []

    for (const [globPath, loader] of Object.entries(frontPages)) {
        const name = extractName(globPath)
        routes.push({
            path: pathOverrides[name] ?? `/${name}`,
            name,
            component: loader,
            meta: { title: getPageTitle(name) }
        })
    }

    for (const [globPath, loader] of Object.entries(secondPages)) {
        const name = extractName(globPath)
        routes.push({
            path: pathOverrides[name] ?? `/${name}`,
            name,
            component: loader,
            meta: { title: getPageTitle(name) }
        })
    }

    return routes
}

function buildBacksideRoutes(): RouteRecordRaw[] {
    const children: RouteRecordRaw[] = []

    for (const [globPath, loader] of Object.entries(backsidePages)) {
        const name = extractName(globPath)
        const meta = metaInfo[name] || { label: name, icon: 'Document' }
        children.push({
            path: name,
            name,
            component: loader,
            meta: { 
                ...meta, 
                title: getPageTitle(name) 
            },
        })
    }

    const backsideRoute: RouteRecordRaw = {
        path: '/backside',
        name: 'backside',
        component: BacksidePage,
        redirect: '/backside/articlemanage',
        meta: { 
            requiresAuth: true,
            title: '后台管理'
        },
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
            meta: { title: '登录' }
        })
    }
    return routes
}

const routes: RouteRecordRaw[] = [
    ...buildFrontRoutes(),
    ...buildLoginRoute(),
    ...buildBacksideRoutes(),
    {
        path: '/testingpage',
        name: 'testingpage',
        component: TestingPage,
        meta: { 
            hidden: true,
            title: '测试页'
        },
    },
    {
        path: '/oauth-callback',
        name: 'oauth-callback',
        component: OAuthCallback,
        meta: { 
            hidden: true,
            title: '第三方登录回调'
        },
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to, _from, next) => {
    const tokenStore = useTokenStore();

    // 更新页面标题
    if (to.meta?.title) {
        document.title = to.meta.title as string;
    } else if (to.name) {
        document.title = getPageTitle(to.name);
    } else {
        document.title = '个人博客';
    }

    // 鉴权逻辑
    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (!tokenStore.token) {
            next({ path: '/login' });
        } else if (!tokenStore.isAdmin) {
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