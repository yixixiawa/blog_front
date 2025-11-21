<template>
    <el-card 
        class="content-card"
        @mousemove="onMouseMove"
        @mouseleave="onMouseLeave"
        :style="{
            transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
            boxShadow: `${shadowX}px ${shadowY}px 30px rgba(0, 0, 0, 0.2)`
        }"
    >
        <template #header>
            <div class="card-icon">💎</div>
            <div class="title">
                {{ props.content?.title || '暂无标题' }}
            </div>
        </template>
        <div class="description">
            {{ props.content?.content || props.content?.describe || '暂无描述' }}
        </div>
    </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 使用 props 变量接收数据
const props = defineProps<{
    content?: {
        id: number
        title: string
        content?: string
        describe?: string
    }
}>()

const rotateX = ref(0)
const rotateY = ref(0)
const shadowX = ref(0)
const shadowY = ref(0)

const onMouseMove = (event: MouseEvent) => {
    const card = event.currentTarget as HTMLElement
    const rect = card.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    const relativeX = (x / rect.width) - 0.5
    const relativeY = (y / rect.height) - 0.5

    rotateY.value = relativeX * 10
    rotateX.value = -relativeY * 10

    shadowX.value = relativeX * 10
    shadowY.value = relativeY * 10
}

const onMouseLeave = () => {
    rotateX.value = 0
    rotateY.value = 0
    shadowX.value = 0
    shadowY.value = 0
}
</script>

<style scoped lang="sass">
@use "@/sass/components/content_card.sass"
</style>