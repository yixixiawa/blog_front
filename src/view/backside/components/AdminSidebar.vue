<template>
  <aside class="admin-sidebar">
    <div class="menu-title">Tables</div>
    <ul class="menu-list">
      <li 
        v-for="table in tables" 
        :key="table.id"
        :class="{ active: currentTable === table.id }"
        @click="$emit('select-table', table.id)"
      >
        {{ table.name }}
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
defineProps<{
  tables: Array<{ id: string; name: string }>;
  currentTable: string;
}>();

defineEmits(['select-table']);
</script>

<style scoped lang="sass">
.admin-sidebar
  width: 240px
  background: rgba(0, 0, 0, 0.2)
  border-right: 1px solid rgba(255, 255, 255, 0.1)
  padding: 20px
  display: flex
  flex-direction: column
  height: 100%

.menu-title
  font-size: 0.85rem
  text-transform: uppercase
  color: rgba(255, 255, 255, 0.5)
  margin-bottom: 15px
  font-weight: bold

.menu-list
  list-style: none
  padding: 0
  margin: 0

  li
    padding: 10px 15px
    margin-bottom: 5px
    border-radius: 6px
    cursor: pointer
    color: rgba(255, 255, 255, 0.8)
    transition: all 0.3s ease
    
    &:hover
      background: rgba(255, 255, 255, 0.05)
      color: #fff
      
    &.active
      background: rgba(87, 170, 180, 0.2)
      color: #57AAB4
      border-left: 3px solid #57AAB4
</style>
