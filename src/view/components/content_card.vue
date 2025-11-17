<template>
    <el-card>
      <template #header>
         {{ content.title }}
      </template>
         {{ content.describe }}
    </el-card>
</template>

<script setup lang="ts">

const content = {
    title: '内容关怀',
    describe: '在这里你可以找到一些关于内容关怀的信息。',
}
</script>

<style scoped lang="sass">
@use "@/sass/components/content_card.sass"
</style>