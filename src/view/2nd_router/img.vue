<template>
    <div>
        helloworld
    </div>
</template>

<script setup lang="ts">
import { fileApi } from '@/script/Model/Model'

const getImageURL = async (file: File) => {
    try {
        // 
        const response = await fileApi.getImageUrl()
        console.log('图片上传成功:', response)
        // 处理上传成功逻辑，例如显示图片等
    } catch (error) {
        console.error('图片上传失败:', error)
        // 处理上传失败逻辑，例如显示错误消息等
    }
}
</script>

<style scoped>

</style>