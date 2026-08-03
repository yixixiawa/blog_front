<template>
    <div class="oauth-manage-page">
        <!-- 头部工具栏 -->
        <div class="toolbar">
            <h2 class="title">第三方登录管理</h2>
            <el-button type="primary" @click="handleCreate">
                <el-icon><Plus /></el-icon>
                新建平台
            </el-button>
        </div>

        <!-- 加载状态 -->
        <el-empty v-if="!loading && platforms.length === 0" description="暂无 OAuth 平台配置" />

        <!-- 平台卡片列表 -->
        <div v-else class="platforms-grid">
            <div 
                v-for="platform in platforms" 
                :key="platform.id"
                class="platform-card"
            >
                <!-- 平台图标和基本信息 -->
                <div class="card-header">
                    <img 
                        v-if="platform.icon_url"
                        :src="platform.icon_url" 
                        :alt="platform.display_name"
                        class="platform-icon"
                    />
                    <div v-else class="platform-icon-placeholder">
                        {{ platform.platform.charAt(0).toUpperCase() }}
                    </div>
                    <div class="platform-info">
                        <h3 class="platform-name">{{ platform.display_name }}</h3>
                        <p class="platform-type">{{ platform.platform }}</p>
                    </div>
                </div>

                <!-- 平台状态 -->
                <div class="card-body">
                    <el-space direction="vertical" :size="8" class="platform-details">
                        <div class="detail-item">
                            <span class="label">Client ID：</span>
                            <code class="value">{{ truncateText(platform.client_id, 30) }}</code>
                        </div>
                        <div class="detail-item">
                            <span class="label">回调地址：</span>
                            <code class="value">{{ truncateText(platform.redirect_url, 30) }}</code>
                        </div>
                        <div class="detail-item">
                            <span class="label">授权地址：</span>
                            <code class="value">{{ truncateText(platform.auth_url, 30) }}</code>
                        </div>
                        <div class="detail-item">
                            <span class="label">状态：</span>
                            <el-tag 
                                :type="platform.is_enabled ? 'success' : 'info'"
                                class="status-tag"
                            >
                                {{ platform.is_enabled ? '已启用' : '已禁用' }}
                            </el-tag>
                        </div>
                        <div class="detail-item">
                            <span class="label">排序：</span>
                            <span class="value">{{ platform.sort_order }}</span>
                        </div>
                    </el-space>
                </div>

                <!-- 操作按钮 -->
                <div class="card-footer">
                    <el-button 
                        type="primary" 
                        link
                        size="small"
                        @click="handleEdit(platform)"
                    >
                        <el-icon><Edit /></el-icon>
                        编辑
                    </el-button>
                    <el-button 
                        :type="platform.is_enabled ? 'warning' : 'success'"
                        link
                        size="small"
                        @click="handleToggleStatus(platform)"
                    >
                        <el-icon><Switch /></el-icon>
                        {{ platform.is_enabled ? '禁用' : '启用' }}
                    </el-button>
                    <el-button 
                        type="success"
                        link
                        size="small"
                        @click="handleTest(platform)"
                    >
                        <el-icon><Timer /></el-icon>
                        测试
                    </el-button>
                    <el-popconfirm
                        title="确认删除此平台配置？"
                        confirm-button-text="确认"
                        cancel-button-text="取消"
                        @confirm="handleDelete(platform.id)"
                    >
                        <template #reference>
                            <el-button 
                                type="danger" 
                                link
                                size="small"
                            >
                                <el-icon><Delete /></el-icon>
                                删除
                            </el-button>
                        </template>
                    </el-popconfirm>
                </div>
            </div>
        </div>

        <!-- 编辑/新建对话框 -->
        <el-dialog 
            v-model="dialogVisible" 
            :title="editingId ? '编辑 OAuth 平台' : '新建 OAuth 平台'"
            :width="isMobile ? '95%' : '600px'"
            :top="isMobile ? '0' : '15vh'"
            @close="resetForm"
        >
            <el-form 
                ref="formRef"
                :model="editForm" 
                :rules="formRules"
                label-width="100px"
                class="oauth-form"
            >
                <el-form-item label="平台名称" prop="platform">
                    <el-input 
                        v-model="editForm.platform" 
                        placeholder="例如: github, google, wechat"
                        :disabled="!!editingId"
                    />
                </el-form-item>

                <el-form-item label="显示名称" prop="display_name">
                    <el-input 
                        v-model="editForm.display_name" 
                        placeholder="例如: GitHub"
                    />
                </el-form-item>

                <el-form-item label="Client ID" prop="client_id">
                    <el-input 
                        v-model="editForm.client_id" 
                        type="password"
                        show-password
                        placeholder="OAuth Client ID"
                    />
                </el-form-item>

                <el-form-item label="Client Secret" prop="client_secret">
                    <el-input 
                        v-model="editForm.client_secret" 
                        type="password"
                        show-password
                        placeholder="OAuth Client Secret，创建时必填，编辑时留空保持不变"
                    />
                </el-form-item>

                <el-form-item label="回调地址" prop="redirect_url">
                    <el-input 
                        v-model="editForm.redirect_url" 
                        placeholder="https://example.com/oauth/callback"
                    />
                </el-form-item>

                <el-form-item label="授权地址" prop="auth_url">
                    <el-input 
                        v-model="editForm.auth_url" 
                        placeholder="https://github.com/login/oauth/authorize"
                    />
                </el-form-item>

                <el-form-item label="令牌地址" prop="token_url">
                    <el-input 
                        v-model="editForm.token_url" 
                        placeholder="https://github.com/login/oauth/access_token"
                    />
                </el-form-item>

                <el-form-item label="用户信息地址" prop="user_info_url">
                    <el-input 
                        v-model="editForm.user_info_url" 
                        placeholder="https://api.github.com/user"
                    />
                </el-form-item>

                <el-form-item label="权限范围" prop="scopes">
                    <el-input 
                        v-model="editForm.scopes" 
                        type="textarea"
                        :rows="2"
                        placeholder="user,repo（逗号分隔）"
                    />
                </el-form-item>

                <el-form-item label="图标 URL" prop="icon_url">
                    <el-input 
                        v-model="editForm.icon_url" 
                        placeholder="https://example.com/icon.png"
                    />
                    <img 
                        v-if="editForm.icon_url"
                        :src="editForm.icon_url"
                        class="icon-preview"
                        @error="() => {}"
                    />
                </el-form-item>

                <el-form-item label="排序顺序" prop="sort_order">
                    <el-input-number 
                        v-model="editForm.sort_order" 
                        :min="0"
                        :max="9999"
                    />
                </el-form-item>

                <el-form-item label="是否启用" prop="is_enabled">
                    <el-switch v-model="editForm.is_enabled" />
                </el-form-item>
            </el-form>

            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="handleSave" :loading="saving">
                        {{ editingId ? '更新' : '创建' }}
                    </el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import { Plus, Edit, Switch, Delete, Timer } from '@element-plus/icons-vue'
import type { OAuthPlatform } from '@/script/Model/oauth'
import { oauthApi } from '@/script/function/oauth'

// 响应式数据
const platforms = ref<OAuthPlatform[]>([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const isMobile = ref(false)
const formRef = ref<FormInstance>()

// 编辑表单
const editForm = ref({
    platform: '',
    display_name: '',
    client_id: '',
    client_secret: '',
    redirect_url: '',
    auth_url: '',
    token_url: '',
    user_info_url: '',
    scopes: '',
    icon_url: '',
    sort_order: 0,
    is_enabled: true,
})

// 表单验证规则
const formRules = {
    platform: [
        { required: true, message: '请输入平台名称', trigger: 'blur' }
    ],
    display_name: [
        { required: true, message: '请输入显示名称', trigger: 'blur' }
    ],
    client_id: [
        { required: true, message: '请输入 Client ID', trigger: 'blur' }
    ],
    redirect_url: [
        { required: true, message: '请输入回调地址', trigger: 'blur' }
    ],
    auth_url: [
        { required: true, message: '请输入授权地址', trigger: 'blur' }
    ],
}

// 检查移动端
const checkMobile = () => {
    isMobile.value = window.innerWidth < 768
}

// 文本截断
const truncateText = (text: string, length: number) => {
    return text.length > length ? text.slice(0, length) + '...' : text
}

// 加载平台列表
const loadPlatforms = async () => {
    loading.value = true
    try {
        const result = await oauthApi.listPlatforms()
        platforms.value = result
    } catch (error: any) {
        ElMessage.error(error.message || '加载平台列表失败')
    } finally {
        loading.value = false
    }
}

// 打开新建对话框
const handleCreate = () => {
    editingId.value = null
    resetForm()
    dialogVisible.value = true
}

// 编辑平台
const handleEdit = (platform: OAuthPlatform) => {
    editingId.value = platform.id
    Object.assign(editForm.value, {
        platform: platform.platform,
        display_name: platform.display_name,
        client_id: platform.client_id,
        client_secret: platform.client_secret || '',
        redirect_url: platform.redirect_url,
        auth_url: platform.auth_url,
        token_url: platform.token_url,
        user_info_url: platform.user_info_url,
        scopes: platform.scopes,
        icon_url: platform.icon_url,
        sort_order: platform.sort_order,
        is_enabled: platform.is_enabled,
    })
    dialogVisible.value = true
}

// 保存平台
const handleSave = async () => {
    await formRef.value?.validate()

    if (!editingId.value && !editForm.value.client_secret.trim()) {
        ElMessage.error('创建平台时必须填写 Client Secret')
        return
    }
    
    saving.value = true
    try {
        if (editingId.value) {
            // 更新
            await oauthApi.updatePlatform(editingId.value, editForm.value)
            ElMessage.success('平台配置已更新')
        } else {
            // 创建
            await oauthApi.createPlatform(editForm.value)
            ElMessage.success('平台配置已创建')
        }
        dialogVisible.value = false
        loadPlatforms()
    } catch (error: any) {
        ElMessage.error(error.message || '保存失败')
    } finally {
        saving.value = false
    }
}

// 切换启用状态
const handleToggleStatus = async (platform: OAuthPlatform) => {
    saving.value = true
    try {
        await oauthApi.updatePlatform(platform.id, {
            ...platform,
            is_enabled: !platform.is_enabled,
        })
        ElMessage.success(`平台已${!platform.is_enabled ? '启用' : '禁用'}`)
        loadPlatforms()
    } catch (error: any) {
        ElMessage.error(error.message || '操作失败')
    } finally {
        saving.value = false
    }
}

const handleTest = async (platform: OAuthPlatform) => {
    try {
        const result = await oauthApi.testPlatform(platform.id)
        if (result.success) {
            ElMessage.success(result.message || '平台配置可用')
        } else {
            ElMessage.warning(result.message || '平台配置不可用')
        }
    } catch (error: any) {
        ElMessage.error(error.message || '测试失败')
    }
}

// 删除平台
const handleDelete = async (id: number) => {
    try {
        await oauthApi.deletePlatform(id)
        ElMessage.success('平台配置已删除')
        loadPlatforms()
    } catch (error: any) {
        ElMessage.error(error.message || '删除失败')
    }
}

// 重置表单
const resetForm = () => {
    editForm.value = {
        platform: '',
        display_name: '',
        client_id: '',
        client_secret: '',
        redirect_url: '',
        auth_url: '',
        token_url: '',
        user_info_url: '',
        scopes: '',
        icon_url: '',
        sort_order: 0,
        is_enabled: true,
    }
    formRef.value?.clearValidate()
}

// 初始化
onMounted(() => {
    checkMobile()
    window.addEventListener('resize', checkMobile)
    loadPlatforms()
})
</script>

<style scoped lang="sass">
.oauth-manage-page
    padding: 20px

.toolbar
    display: flex
    justify-content: space-between
    align-items: center
    margin-bottom: 20px
    padding: 15px
    background: rgba(255, 255, 255, 0.05)
    border-radius: 8px
    backdrop-filter: blur(10px)

    .title
        font-size: 1.5rem
        font-weight: bold
        color: #fff
        margin: 0

.platforms-grid
    display: grid
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr))
    gap: 20px

    @media (max-width: 768px)
        grid-template-columns: 1fr

.platform-card
    background: rgba(255, 255, 255, 0.08)
    border: 1px solid rgba(255, 255, 255, 0.1)
    border-radius: 12px
    padding: 20px
    transition: all 0.3s ease
    display: flex
    flex-direction: column

    &:hover
        background: rgba(255, 255, 255, 0.12)
        border-color: rgba(87, 170, 180, 0.5)
        box-shadow: 0 8px 24px rgba(87, 170, 180, 0.2)

.card-header
    display: flex
    gap: 15px
    margin-bottom: 15px
    align-items: flex-start

.platform-icon
    width: 64px
    height: 64px
    border-radius: 8px
    object-fit: cover
    border: 1px solid rgba(255, 255, 255, 0.2)

.platform-icon-placeholder
    width: 64px
    height: 64px
    border-radius: 8px
    background: linear-gradient(135deg, #57AAB4, #4a9197)
    display: flex
    align-items: center
    justify-content: center
    font-size: 24px
    font-weight: bold
    color: white

.platform-info
    flex: 1

    .platform-name
        margin: 0 0 5px 0
        color: #fff
        font-size: 16px
        font-weight: bold

    .platform-type
        margin: 0
        color: rgba(255, 255, 255, 0.6)
        font-size: 12px

.card-body
    flex: 1
    margin-bottom: 15px

.platform-details
    width: 100%

.detail-item
    display: flex
    justify-content: space-between
    align-items: center
    font-size: 12px
    color: rgba(255, 255, 255, 0.8)

    .label
        font-weight: 600
        color: rgba(255, 255, 255, 0.9)

    .value
        background: rgba(0, 0, 0, 0.2)
        padding: 2px 6px
        border-radius: 4px
        font-family: 'Courier New', monospace
        color: #57AAB4
        max-width: 200px
        overflow: hidden
        text-overflow: ellipsis
        white-space: nowrap

    .status-tag
        margin-left: auto

.card-footer
    display: flex
    gap: 8px
    border-top: 1px solid rgba(255, 255, 255, 0.1)
    padding-top: 12px

    :deep(.el-button)
        flex: 1
        text-align: center

.oauth-form
    :deep(.el-form-item)
        margin-bottom: 18px

    .icon-preview
        margin-top: 10px
        max-width: 100px
        max-height: 100px
        border-radius: 4px
        border: 1px solid rgba(255, 255, 255, 0.2)

.dialog-footer
    display: flex
    justify-content: flex-end
    gap: 8px
</style>