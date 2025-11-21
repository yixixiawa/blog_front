import { createRouter, createWebHistory } from "vue-router";

import Home from "@/view/home.vue";
import Index from "@/view/2nd_router/index.vue";
import Img from "@/view/2nd_router/img.vue";
import Shipin from "@/view/2nd_router/shipin.vue";
import Detail from "@/view/2nd_router/detail.vue";

const routes = [
    {
        path: '/',
        redirect: '/home/index'
    },
    {
        path: '/home',
        component: Home,
        children: [
            {
                path: '',
                name: 'home-default',
                redirect: 'index'
            },
            {
                name: 'index',
                path: 'index',
                component: Index,
            },
            {
                name: 'img',
                path: 'img',
                component: Img,
            },
            {
                name: 'shipin',
                path: 'shipin',
                component: Shipin,
            },
            {
                name: 'detail',
                path: 'detail/:id',
                component: Detail
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;