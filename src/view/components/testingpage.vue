<template>
    <div>
        <el-button type="primary" @click="testFunction">获取content</el-button>
    </div>
    <div>
        <input type="file" ref="fileInput" style="display: none" @change="handleFileChange" />
        <el-button type="primary" @click="testInputfile">上传测试</el-button>
    </div>
    <div style="margin-top: 12px">
        <el-button :loading="webrtcLoading" type="success" @click="testWebRTC">检测 WebRTC</el-button>
    </div>
    <div style="margin-top: 12px">
        <el-button :loading="apiLoading" @click="testImages">检测图片列表</el-button>
        <el-button :loading="apiLoading" @click="testGoods">检测商品接口</el-button>
        <el-button :loading="apiLoading" @click="testOAuthPlatforms">检测 OAuth 平台</el-button>
    </div>
    <div v-if="webrtcResult" style="margin-top: 12px; white-space: pre-wrap">
        {{ webrtcResult }}
    </div>
    <div v-if="apiResult" style="margin-top: 12px; white-space: pre-wrap">
        {{ apiResult }}
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { GetContentData } from "@/script/function/content";
import { UploadFile } from "@/script/function/file";
import { GetImgList } from "@/script/function/file";
import { SearchGoods } from "@/script/function/goods";
import { getOAuthPlatforms } from "@/script/function/oauth";
import { isWebRTCSupported, probeWebRTCIp } from '@/script/Model/GetIP'

const fileInput = ref<HTMLInputElement | null>(null);
const webrtcLoading = ref(false)
const webrtcResult = ref('')
const apiLoading = ref(false)
const apiResult = ref('')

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
            const res = await UploadFile(file);
            console.log('Upload success:', res);
        } catch (e) {
            console.error('Upload failed:', e);
        }
    }
}

async function runApiCheck(label: string, task: () => Promise<any>) {
    apiLoading.value = true
    apiResult.value = ''

    try {
        const result = await task()
        apiResult.value = `${label}:\n${JSON.stringify(result, null, 2)}`
    } catch (error: any) {
        apiResult.value = `${label} 失败: ${error?.message || '未知错误'}`
    } finally {
        apiLoading.value = false
    }
}

async function testImages() {
    await runApiCheck('图片列表', async () => await GetImgList())
}

async function testGoods() {
    await runApiCheck('商品接口', async () => await SearchGoods({ page: 1, page_size: 5 }))
}

async function testOAuthPlatforms() {
    await runApiCheck('OAuth 平台', async () => await getOAuthPlatforms())
}

async function testWebRTC() {
    webrtcLoading.value = true
    webrtcResult.value = ''

    try {
        if (!isWebRTCSupported()) {
            webrtcResult.value = '当前浏览器不支持 WebRTC'
            return
        }

        const result = await probeWebRTCIp(8000)
        webrtcResult.value = JSON.stringify(result, null, 2)
    } catch (error: any) {
        webrtcResult.value = error?.message || 'WebRTC 检测失败'
    } finally {
        webrtcLoading.value = false
    }
}

</script>

<style scoped>

</style>