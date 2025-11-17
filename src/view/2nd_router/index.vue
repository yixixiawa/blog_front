<template>
    <div>
        <el-container>
          <el-container>
            <el-header>
                <BlogHeader/>
            </el-header>
            <el-aside width="200px">
                <introduce_card />
            </el-aside>
            <el-main>
              <Content_cared/>
            </el-main>
            <el-footer>footer</el-footer>
          </el-container>
        </el-container>
    </div>
</template>

<script setup lang="ts">
import BlogHeader from '@/view/components/BlogHeader.vue'
import introduce_card from '@/view/components/introduce_card.vue'
import { userApi, contentApi, tagApi } from '@/script/Model/Model'

</script>

<style scoped lang="sass">
@use "@/sass/components/index.sass"
</style>