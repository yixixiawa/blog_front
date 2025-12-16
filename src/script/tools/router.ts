import Detail from "@/view/second_router/detail.vue";
import Testingpage from "@/view/components/testingpage.vue";
import Home from "@/view/home.vue";
import { createRouter, createWebHistory } from "vue-router";


const routes = [
    {
        path: '/',
        name: 'home',
        component: Home
    },
    {
        path: '/detail/:id',
        name: 'detail',
        component: Detail
    },
    {
        path: '/test',
        name: 'test',
        component: Testingpage
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;