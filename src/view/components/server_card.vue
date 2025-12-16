<template>
    <div class="server-card">
        <el-card class="server-card__container" shadow="hover">
            <div class="server-card__header">
                <slot name="header"> {{ props.serverName }} </slot>
            </div>
            <div class="server-card__body">
                <slot name="body"> {{ props.serverStatus }} </slot>
            </div>
            <div class="server-card__footer">
                <slot name="footer"> {{ props.serverIP }} - {{ props.serverLocation }} </slot>
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{
    // 服务器名称
    serverName: string
    // 服务器状态
    serverStatus: 'online' | 'offline' | 'maintenance'
    // 服务器IP地址
    serverIP: string
    // 服务器位置
    serverLocation: string
}>()

</script>

<style scoped lang="sass">
@use "@/sass/components/server_card.sass"
</style>