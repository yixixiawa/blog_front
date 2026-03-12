<template>
    <div class="backside-page">
        <AdminHeader />
    </div>
</template>

<script setup lang="ts">
import AdminHeader from './components/AdminHeader.vue'
</script>

<style scoped lang="sass">
.backside-page
    min-height: 100vh
    background: #1a1a1a
    color: #fff

.content-container
    padding: 20px
</style>