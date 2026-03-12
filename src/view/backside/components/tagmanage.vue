<template>
    <div class="manage-page">
        <div class="toolbar">
            <h2>标签管理</h2>
            <button class="btn-primary" @click="handleCreate">新建</button>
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

        <!-- 编辑对话框 -->
        <el-dialog 
            v-model="dialogVisible" 
            title="编辑标签" 
            :width="dialogWidth"
            class="custom-dialog"
            :top="isMobile ? '0' : '15vh'"
        >
            <el-form :model="editForm" label-width="80px">
                <el-form-item label="标签名">
                    <el-input v-model="editForm.tag_name" />
                </el-form-item>
                <el-form-item label="描述">
                    <el-input v-model="editForm.description" type="textarea" :rows="3" />
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import AdminTable from '@/view/backside/components/AdminTable.vue'
import { GetAllTag, DeleteTag, UpdateTag, CreateTag } from '@/script/function/tag'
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
const dialogVisible = ref(false)
const saving = ref(false)
const editForm = ref<any>({})

const isMobile = ref(false)
const checkMobile = () => {
    isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
    checkMobile()
    window.addEventListener('resize', checkMobile)
    loadData()
})

onUnmounted(() => {
    window.removeEventListener('resize', checkMobile)
})

const dialogWidth = computed(() => isMobile.value ? '90%' : '80%')

const columns = [
    { key: 'tag_id', label: 'ID' },
    { key: 'tag_name', label: '标签名' },
    { key: 'description', label: '描述' },
    { key: 'contentCount', label: '文章数' }
]

const loadData = async () => {
    loading.value = true
    try {
        const res = await GetAllTag()
        allData.value = res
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

const handleCreate = () => {
    editForm.value = {
        tag_name: '',
        description: ''
    }
    dialogVisible.value = true
}

const handleEdit = (row: any) => {
    editForm.value = { ...row }
    dialogVisible.value = true
}

const handleSave = async () => {
    saving.value = true
    try {
        if (editForm.value.tag_id) {
            await UpdateTag(editForm.value.tag_id, {
                tag_name: editForm.value.tag_name,
                description: editForm.value.description
            })
            ElMessage.success('更新成功')
        } else {
            await CreateTag({
                tag_name: editForm.value.tag_name,
                description: editForm.value.description
            })
            ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        loadData() // Reload data after save
    } catch (error) {
        console.error('Save failed:', error)
        ElMessage.error('保存失败')
    } finally {
        saving.value = false
    }
}

const handleDelete = async (id: number) => {
    try {
        await ElMessageBox.confirm('确定要删除吗？', '警告', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        })
        await DeleteTag(id)
        ElMessage.success('删除成功')
        loadData()
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error('删除失败')
        }
    }
}

</script>

<style lang="sass">
.custom-dialog
    height: 70vh
    display: flex
    flex-direction: column
    
    .el-dialog__body
        flex: 1
        overflow-y: auto
        padding: 20px

    @media (max-width: 768px)
        height: 100vh
        margin: 0 !important
        border-radius: 0
</style>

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