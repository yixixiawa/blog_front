<template>
    <div class="manage-page">
        <div class="toolbar">
            <h2>文章管理</h2>
            <button class="btn-primary" @click="handleCreate">新建</button>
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
            :title="editForm.id ? '编辑文章' : '新增文章'" 
            :width="dialogWidth"
            class="custom-dialog"
            :top="isMobile ? '0' : '5vh'"
            destroy-on-close
            :close-on-click-modal="false"
            :close-on-press-escape="false"
        >
            <el-form :model="editForm" :rules="rules" ref="formRef" label-width="80px" class="article-form">
                <el-form-item label="标题" prop="title">
                    <el-input v-model="editForm.title" placeholder="请输入文章标题" />
                </el-form-item>
                
                <el-form-item label="简介" prop="brief_introduction">
                    <el-input 
                        v-model="editForm.brief_introduction" 
                        type="textarea" 
                        :rows="3" 
                        placeholder="请输入文章简介"
                        maxlength="200"
                        show-word-limit
                    />
                </el-form-item>

                <el-form-item label="标签">
                    <el-select 
                        v-model="editForm.tagIds" 
                        multiple 
                        placeholder="请选择标签" 
                        style="width: 100%"
                    >
                        <el-option 
                            v-for="tag in availableTags" 
                            :key="tag.tag_id" 
                            :label="tag.tag_name" 
                            :value="tag.tag_id"
                        >
                            <div class="tag-option">
                                <span>{{ tag.tag_name }}</span>
                            </div>
                        </el-option>
                    </el-select>
                </el-form-item>

                <el-form-item label="状态" prop="status">
                    <el-select v-model="editForm.status">
                        <el-option label="草稿" value="draft" />
                        <el-option label="发布" value="published" />
                        <el-option label="归档" value="archived" />
                    </el-select>
                </el-form-item>

                <el-form-item label="内容" prop="content" class="content-item">
                    <div class="markdown-editor">
                        <div class="editor-toolbar">
                            <el-button-group>
                                <el-button size="small" :type="previewMode === 'edit' ? 'primary' : ''"
                                    @click="previewMode = 'edit'">
                                    编辑
                                </el-button>
                                <el-button size="small" :type="previewMode === 'split' ? 'primary' : ''"
                                    @click="previewMode = 'split'">
                                    分栏预览
                                </el-button>
                                <el-button size="small" :type="previewMode === 'preview' ? 'primary' : ''"
                                    @click="previewMode = 'preview'">
                                    预览
                                </el-button>
                            </el-button-group>
                            <div class="editor-tips">
                                支持 Markdown 语法
                            </div>
                        </div>

                        <div class="editor-content" :class="`mode-${previewMode}`">
                            <!-- 编辑器 -->
                            <div class="editor-pane" v-if="previewMode === 'edit' || previewMode === 'split'">
                                <el-input 
                                    type="textarea" 
                                    v-model="editForm.content" 
                                    :rows="15"
                                    placeholder="请输入文章内容，支持 Markdown 语法" 
                                    resize="none" 
                                    class="content-editor"
                                    @keydown.tab.prevent="handleTabKey"
                                />
                            </div>

                            <!-- 预览区域 -->
                            <div class="preview-pane" v-if="previewMode === 'preview' || previewMode === 'split'">
                                <div class="preview-content markdown-body" v-html="renderedMarkdown"></div>
                            </div>
                        </div>
                    </div>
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
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import AdminTable from '@/view/backside/components/AdminTable.vue'
import { GetContentData, DeleteContent, UpdateContent, CreateContent, AddContentTags } from '@/script/function/content'
import { GetAllTag } from '@/script/function/tag'
import { ElMessage, ElMessageBox } from 'element-plus'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

const tableData = ref<any[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = 10
const loading = ref(false)
const dialogVisible = ref(false)
const saving = ref(false)
const editForm = ref<any>({
    tagIds: []
})
const formRef = ref()
const availableTags = ref<any[]>([])
const previewMode = ref<'edit' | 'split' | 'preview'>('edit')

const isMobile = ref(false)
const checkMobile = () => {
    isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
    checkMobile()
    window.addEventListener('resize', checkMobile)
    loadData()
    loadTags()
})

onUnmounted(() => {
    window.removeEventListener('resize', checkMobile)
})

const dialogWidth = computed(() => isMobile.value ? '95%' : '90%')

const columns = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: '标题' },
    { key: 'authorName', label: '作者' },
    { key: 'createdAt', label: '创建时间' },
    { key: 'status', label: '状态' }
]

const rules = {
    title: [
        { required: true, message: '请输入标题', trigger: 'blur' },
        { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
    ],
    brief_introduction: [
        { required: true, message: '请输入简介', trigger: 'blur' },
        { min: 1, max: 200, message: '长度在 1 到 200 个字符', trigger: 'blur' }
    ],
    content: [
        { required: true, message: '请输入内容', trigger: 'blur' }
    ],
    status: [
        { required: true, message: '请选择状态', trigger: 'change' }
    ]
}

// Markdown 渲染
const renderedMarkdown = computed(() => {
    if (!editForm.value.content) {
        return '<p>请输入内容...</p>'
    }
    marked.setOptions({
        breaks: true,
        gfm: true
    })
    const rendered = marked(editForm.value.content) as string
    return DOMPurify.sanitize(rendered, {
        USE_PROFILES: { html: true },
    })
})

const loadData = async () => {
    loading.value = true
    try {
        const res = await GetContentData({ page: currentPage.value, page_size: pageSize })
        tableData.value = res.list
        total.value = res.total
    } catch (error) {
        console.error('Load data failed:', error)
        ElMessage.error('加载数据失败')
    } finally {
        loading.value = false
    }
}

const loadTags = async () => {
    try {
        const res = await GetAllTag()
        availableTags.value = res
    } catch (error) {
        console.error('Load tags failed:', error)
    }
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    loadData()
}

const handleCreate = () => {
    editForm.value = {
        title: '',
        content: '',
        brief_introduction: '',
        status: 'draft',
        tagIds: []
    }
    previewMode.value = 'edit'
    dialogVisible.value = true
}

const handleEdit = (row: any) => {
    editForm.value = { 
        ...row,
        tagIds: row.tags ? row.tags.map((t: any) => t.tag_id) : []
    }
    previewMode.value = 'edit'
    dialogVisible.value = true
}

const handleTabKey = (e: any) => {
    const textarea = e.target
    const start = textarea.selectionStart
    const end = textarea.selectionEnd

    const newText = editForm.value.content.substring(0, start) +
        '    ' +
        editForm.value.content.substring(end)

    editForm.value.content = newText

    nextTick(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4
    })
}

const handleSave = async () => {
    if (!formRef.value) return
    
    await formRef.value.validate(async (valid: boolean) => {
        if (valid) {
            saving.value = true
            try {
                let contentId = editForm.value.id
                
                if (contentId) {
                    await UpdateContent(contentId, {
                        title: editForm.value.title,
                        content: editForm.value.content,
                        brief_introduction: editForm.value.brief_introduction,
                        status: editForm.value.status,
                    })
                    ElMessage.success('更新成功')
                } else {
                    const res = await CreateContent({
                        title: editForm.value.title,
                        content: editForm.value.content || '',
                        brief_introduction: editForm.value.brief_introduction,
                        status: editForm.value.status,
                    })
                    contentId = res.id // Assuming response contains the new ID
                    ElMessage.success('创建成功')
                }

                // Handle tags if needed - currently API supports AddContentTags
                if (editForm.value.tagIds && editForm.value.tagIds.length > 0 && contentId) {
                    // Note: This is a simplified approach. Ideally we should diff tags or use a setTags API
                    // For now, we'll just try to add them. 
                    // If your backend supports updating tags directly in UpdateContent/CreateContent, use that instead.
                    try {
                        await AddContentTags(contentId, editForm.value.tagIds)
                    } catch (tagError) {
                        console.warn('Failed to update tags:', tagError)
                    }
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
    })
}

const handleDelete = async (id: number) => {
    try {
        await ElMessageBox.confirm('确定要删除吗？', '警告', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        })
        await DeleteContent(id)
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
    height: 90vh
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

.markdown-body
    h1, h2, h3, h4, h5, h6
        margin-top: 24px
        margin-bottom: 16px
        font-weight: 600
        line-height: 1.25
    
    p
        margin-top: 0
        margin-bottom: 16px
    
    code
        padding: 0.2em 0.4em
        margin: 0
        font-size: 85%
        background-color: rgba(175, 184, 193, 0.2)
        border-radius: 6px
    
    pre
        padding: 16px
        overflow: auto
        font-size: 85%
        line-height: 1.45
        background-color: #f6f8fa
        border-radius: 6px
        
        code
            padding: 0
            margin: 0
            background-color: transparent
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

.markdown-editor
    border: 1px solid #dcdfe6
    border-radius: 4px
    overflow: hidden
    width: 100%

.editor-toolbar
    padding: 8px 12px
    border-bottom: 1px solid #dcdfe6
    background-color: #f5f7fa
    display: flex
    justify-content: space-between
    align-items: center

.editor-tips
    font-size: 12px
    color: #909399

.editor-content
    display: flex
    height: 500px
    background: #fff
    
    &.mode-edit
        .editor-pane
            width: 100%
            display: block
        .preview-pane
            display: none
            
    &.mode-preview
        .editor-pane
            display: none
        .preview-pane
            width: 100%
            display: block
            
    &.mode-split
        .editor-pane
            width: 50%
            border-right: 1px solid #dcdfe6
        .preview-pane
            width: 50%

.editor-pane
    height: 100%
    
    :deep(.el-textarea__inner)
        height: 100% !important
        border: none
        border-radius: 0
        padding: 15px
        font-family: monospace
        &:focus
            box-shadow: none

.preview-pane
    height: 100%
    overflow-y: auto
    padding: 15px
    background-color: #fff
    color: #24292f

.tag-option
    display: flex
    justify-content: space-between
    align-items: center
</style>