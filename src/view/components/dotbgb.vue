<template>
    <div class="canvas-container" ref="containerRef">
        <canvas ref="canvasRef"></canvas>
    </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)

// 配置参数
const config = {
    dotCount: 50,          // 点的数量
    connectDistance: 100,  // 连线距离阈值
    mouseDistance: 150,    // 鼠标吸附距离
    dotColor: 'rgba(0, 0, 0, 0.5)', // 点的颜色
    lineColor: 'rgba(0, 0, 0, 0.1)', // 线的颜色
    dotSpeed: 1            // 点的运动速度
}

interface Dot {
    x: number
    y: number
    vx: number
    vy: number
}

const mouseRadius = 200 // 鼠标影响半径

let dots: Dot[] = []
let animationFrameId: number
let mouse = { x: -1000, y: -1000 } // 初始鼠标位置在屏幕外

// 初始化点
const initDots = (width: number, height: number) => {
    dots = []
    for (let i = 0; i < config.dotCount; i++) {
        dots.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * config.dotSpeed,
            vy: (Math.random() - 0.5) * config.dotSpeed
        })
    }
}

// 绘制函数
const draw = () => {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    ctx.clearRect(0, 0, width, height)

    // 更新并绘制每个点
        // 更新并绘制每个点
    dots.forEach((dot, index) => {
        // 移动
        dot.x += dot.vx
        dot.y += dot.vy

        // 边界反弹
        if (dot.x < 0 || dot.x > width) dot.vx *= -1
        if (dot.y < 0 || dot.y > height) dot.vy *= -1

        // 计算点与鼠标的距离
        const dxMouse = dot.x - mouse.x
        const dyMouse = dot.y - mouse.y
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse)

        // 如果距离大于 200px，则跳过绘制（相当于 display: none）
        // 注意：如果鼠标移出屏幕(mouse坐标为-1000)，所有点都会消失，
        // 如果你希望鼠标移出时显示所有点，需要修改这个判断条件。
        // 这里严格按照需求：鼠标半径200px外的点不显示。
        if (distMouse > mouseRadius) {
            return 
        }

        // 绘制点
        ctx.beginPath()
        ctx.arc(dot.x, dot.y, 2, 0, Math.PI * 2)
        ctx.fillStyle = config.dotColor
        ctx.fill()

        // 1. 点与点连线
        for (let j = index + 1; j < dots.length; j++) {
            const otherDot = dots[j]
            
            // 优化：如果另一个点也被隐藏了，就不需要连线了
            // 这里简单判断一下另一个点是否在鼠标范围内
            const dxOtherMouse = otherDot.x - mouse.x
            const dyOtherMouse = otherDot.y - mouse.y
            const distOtherMouse = Math.sqrt(dxOtherMouse * dxOtherMouse + dyOtherMouse * dyOtherMouse)
            
            if (distOtherMouse > mouseRadius) continue;

            const dx = dot.x - otherDot.x
            const dy = dot.y - otherDot.y
            const distance = Math.sqrt(dx * dx + dy * dy)

            if (distance < config.connectDistance) {
                ctx.beginPath()
                ctx.moveTo(dot.x, dot.y)
                ctx.lineTo(otherDot.x, otherDot.y)
                ctx.strokeStyle = config.lineColor
                // 距离越近线越粗/越不透明
                ctx.lineWidth = 1 - distance / config.connectDistance
                ctx.stroke()
            }
        }

        // 2. 点与鼠标连线 (既然点都在鼠标60px内，肯定小于 mouseDistance 150，可以直接画)
        // 保持原有逻辑以防参数调整
        if (distMouse < config.mouseDistance) {
            ctx.beginPath()
            ctx.moveTo(dot.x, dot.y)
            ctx.lineTo(mouse.x, mouse.y)
            ctx.strokeStyle = config.lineColor
            ctx.stroke()
        }
    })

    animationFrameId = requestAnimationFrame(draw)
}

const handleResize = () => {
    if (containerRef.value && canvasRef.value) {
        canvasRef.value.width = containerRef.value.clientWidth
        canvasRef.value.height = containerRef.value.clientHeight
        // 重新初始化点的位置，防止点在画布外
        initDots(canvasRef.value.width, canvasRef.value.height)
    }
}

const handleMouseMove = (e: MouseEvent) => {
    if (!canvasRef.value) return
    const rect = canvasRef.value.getBoundingClientRect()
    mouse.x = e.clientX - rect.left
    mouse.y = e.clientY - rect.top
}

const handleMouseLeave = () => {
    mouse.x = -1000
    mouse.y = -1000
}

onMounted(() => {
    handleResize()
    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)
    // 如果只想在canvas区域内响应鼠标，可以用 canvasRef.value.addEventListener
    
    draw()
})

onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('mousemove', handleMouseMove)
    cancelAnimationFrame(animationFrameId)
})
</script>

<style scoped lang="sass">
@use "@/sass/components/dotbgb.sass"
</style>