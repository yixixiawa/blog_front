<template>
    <div>
        <el-button type="primary" @click="testFunction">获取content</el-button>
    </div>
    <div>
        <input type="file" ref="fileInput" style="display: none" @change="handleFileChange" />
        <el-button type="primary" @click="testInputfile">上传测试</el-button>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { GetContentData } from "@/script/function/content";
import { fileApi } from "@/script/Model/file_upload";

const fileInput = ref<HTMLInputElement | null>(null);

function testFunction() {
    console.log(GetContentData());
}

function testInputfile() {
    fileInput.value?.click();
}

async function handleFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
        const file = target.files[0];
        try {
            const res = await fileApi.uploadFile(file);
            console.log('Upload success:', res);
        } catch (e) {
            console.error('Upload failed:', e);
        }
    }
}

</script>

<style scoped>

</style>