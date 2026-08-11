<script setup lang="ts">
import { onMounted } from 'vue'

onMounted(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    
    console.log('App mounted. Saved theme:', savedTheme)

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark')
    } else {
        document.documentElement.setAttribute('data-theme', 'light')
    }
})
</script>

<template>
    <RouterView /> 
</template>