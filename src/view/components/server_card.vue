<template>
    <div class="server-card">
        <el-card class="server-card__container" shadow="hover">
            <div class="server-card__header">
                <slot name="header"></slot>
            </div>
            <div class="server-card__body">
                <slot name="body"></slot>
            </div>
            <div class="server-card__footer">
                <slot name="footer"></slot>
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">

</script>

<style scoped lang="sass">
@use "@/sass/components/server_card.sass"
</style>