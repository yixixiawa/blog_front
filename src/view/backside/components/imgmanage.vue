<template>
    <div class="manage-page">
        <div class="toolbar">
            <h2>图片与文件管理</h2>
            <input type="file" ref="fileInput" style="display: none" @change="handleFileChange" accept="image/*" />
            <button class="btn-primary" @click="triggerUpload">上传</button>
        </div>

        <AdminTable 
            :columns="columns" 
            :data="tableData" 
            :page="currentPage"
            :loading="loading"
            :total="allData.length"
            :page-size="pageSize"
            @edit="handleEdit"
            @delete="handleDelete"
            @page-change="handlePageChange"
        />
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminTable from '@/view/backside/components/AdminTable.vue'
import { GetImgList, UploadImg } from '@/script/function/file'
import { ElMessage, ElMessageBox } from 'element-plus'

const allData = ref<any[]>([])
const tableData = computed(() => {
    const start = (currentPage.value - 1) * pageSize
    const end = start + pageSize
    return allData.value.slice(start, end)
})
const currentPage = ref(1)
const pageSize = 10
const loading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const columns = [
    { key: 'url', label: '预览' },
    { key: 'filename', label: '文件名' }
]

const loadData = async () => {
    loading.value = true
    try {
        const res = await GetImgList()
        // 转换图片列表格式以适应表格
        allData.value = res.map((url: string) => ({ url, filename: url.split('/').pop() }))
    } catch (error) {
        console.error('Load data failed:', error)
        ElMessage.error('加载数据失败')
    } finally {
        loading.value = false
    }
}

const handlePageChange = (page: number) => {
    currentPage.value = page
}

const triggerUpload = () => {
    fileInput.value?.click()
}

const handleFileChange = async (event: Event) => {
    const target = event.target as HTMLInputElement
    if (target.files && target.files.length > 0) {
        const file = target.files[0]
        try {
            loading.value = true
            await UploadImg(file)
            ElMessage.success('上传成功')
            loadData() // Reload data after upload
        } catch (error) {
            console.error('Upload failed:', error)
            ElMessage.error('上传失败')
        } finally {
            loading.value = false
            // Clear input
            target.value = ''
        }
    }
}

const handleCreate = () => {
    triggerUpload()
}

const handleEdit = (row: any) => {
    // Copy URL to clipboard
    navigator.clipboard.writeText(row.url).then(() => {
        ElMessage.success('链接已复制')
    })
}

const handleDelete = async (id: number) => {
    // Currently no delete API for images in the provided model
    ElMessage.info('删除功能暂未开放')
}

onMounted(() => {
    loadData()
})
</script>

<style scoped lang="sass">
.manage-page
    padding: 20px

.toolbar
    display: flex
    justify-content: space-between
    align-items: center
    margin-bottom: 20px

    h2
        margin: 0
        font-size: 24px
        color: #57AAB4

.btn-primary
    padding: 8px 20px
    background: #57AAB4
    border: none
    border-radius: 4px
    color: white
    cursor: pointer
    transition: background 0.3s

    &:hover
        background: #4a929b
</style>