<template>
    <div>
        <el-form ref="form" :model="form" :rules="rules" label-width="80px">
            <el-form-item label="账号" prop="name">
                <el-input placeholder="请填写账号" :maxLength="20" v-model="form.username"></el-input>
            </el-form-item>
            <el-form-item label="密码" prop="password">
                <el-input type="password" placeholder="请填写密码" v-model="form.password"></el-input>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { userApi } from '@/script/Model/Model'

const form = reactive({
    username: '',
    password: ''
})

const rules = {
    username: [
        { required: true, message: '请输入账号', trigger: 'blur' },
        { min: 3, max: 20, message: '账号长度在3到20个字符之间', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: 'blur' }
    ]
}

const formRef = ref<any>(null)

// 登录操作（替换原有 login 实现）
const login = async () => {
    formRef.value.validate(async (valid: boolean) => {
        if (valid) {
            try {
                const response = await userApi.login({
                    username: form.username,
                    password: form.password
                })
                console.log('登录成功:', response)
                // 处理登录成功逻辑，例如存储 token，跳转页面等
            } catch (error) {
                console.error('登录失败:', error)
                // 处理登录失败逻辑，例如显示错误消息等
            }
        } else {
            console.log('表单验证失败')
            return false
        }
    })
}

</script>

<style scoped></style>