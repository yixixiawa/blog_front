<template>
    <div class="manage-page">
        <div class="toolbar">
            <h2>用户管理</h2>
            <div class="search-box">
                <el-input v-model="searchId" placeholder="输入用户ID查询" style="width: 200px; margin-right: 10px" />
                <button class="btn-primary" @click="handleSearch">查询</button>
            </div>
        </div>

        <AdminTable 
            :columns="columns" 
            :data="tableData" 
            :page="currentPage"
            :loading="loading"
            :total="total"
            :page-size="pageSize"
            @edit="handleEdit"
            @delete="handleDelete"
            @page-change="handlePageChange"
        />

        <!-- 编辑对话框 -->
        <el-dialog 
            v-model="dialogVisible" 
            title="编辑用户" 
            :width="dialogWidth"
            class="custom-dialog"
            :top="isMobile ? '0' : '15vh'"
        >
            <el-form :model="editForm" label-width="80px">
                <el-form-item label="用户名">
                    <el-input v-model="editForm.username" disabled />
                </el-form-item>
                <el-form-item label="邮箱">
                    <el-input v-model="editForm.email" />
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
import { getUserInfo, updateUserInfo, deleteUser, getUserList } from '@/script/function/user_function'
import { ElMessage, ElMessageBox } from 'element-plus'

const tableData = ref<any[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = 10
const loading = ref(false)
const dialogVisible = ref(false)
const saving = ref(false)
const editForm = ref<any>({})
const searchId = ref('')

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
    { key: 'id', label: 'ID' },
    { key: 'username', label: '用户名' },
    { key: 'email', label: '邮箱' },
    { key: 'role', label: '角色' }
]

const loadData = async () => {
    loading.value = true
    try {
        const res = await getUserList({ page: currentPage.value, page_size: pageSize })
        tableData.value = res.list
        total.value = res.total
    } catch (error) {
        console.error('Load data failed:', error)
        ElMessage.error('加载数据失败')
    } finally {
        loading.value = false
    }
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    loadData()
}

const handleCreate = () => {
    ElMessage.info('注册功能请使用前台注册页面')
}

const handleEdit = (row: any) => {
    editForm.value = { ...row }
    dialogVisible.value = true
}

const handleSave = async () => {
    saving.value = true
    try {
        await updateUserInfo(editForm.value.id, {
            nickname: editForm.value.nickname,
            email: editForm.value.email,
            bio: editForm.value.bio
        })
        ElMessage.success('保存成功')
        dialogVisible.value = false
        handleSearch() // Reload current user
    } catch (error) {
        console.error('Save failed:', error)
        ElMessage.error('保存失败')
    } finally {
        saving.value = false
    }
}

const handleDelete = async (id: number) => {
    try {
        await ElMessageBox.confirm('确定要删除该用户吗？', '警告', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        })
        await deleteUser(id)
        ElMessage.success('删除成功')
        tableData.value = []
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error('删除失败')
        }
    }
}



const handleSearch = async () => {
    if (!searchId.value) return
    loading.value = true
    try {
        const res = await getUserInfo(Number(searchId.value))
        tableData.value = [res]
    } catch (error) {
        console.error('Search failed:', error)
        ElMessage.error('查询失败')
        tableData.value = []
    } finally {
        loading.value = false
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