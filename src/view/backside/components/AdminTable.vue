<template>
  <div class="admin-table-container" v-loading="loading || false">
    <table class="admin-table">
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key">{{ col.label }}</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in data" :key="row.id || row.url">
          <td v-for="col in columns" :key="col.key">
            <!-- 特殊处理图片列 -->
            <template v-if="col.key === 'url'">
                <img :src="row[col.key]" class="table-img" alt="preview" />
            </template>
            <template v-else>
                {{ row[col.key] }}
            </template>
          </td>
          <td class="actions-cell">
            <button class="btn-icon edit" @click="$emit('edit', row)">编辑</button>
            <button class="btn-icon delete" @click="$emit('delete', row.id)">删除</button>
          </td>
        </tr>
        <tr v-if="data.length === 0">
          <td :colspan="columns.length + 1" class="empty-state">暂无数据</td>
        </tr>
      </tbody>
    </table>
    
    <div class="pagination" v-if="data.length > 0 || page > 1">
      <button :disabled="page <= 1" @click="$emit('page-change', page - 1)">上一页</button>
      <span>第 {{ page }} 页</span>
      <button :disabled="isLastPage" @click="$emit('page-change', page + 1)">下一页</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  columns: Array<{ key: string; label: string }>;
  data: Array<any>;
  page: number;
  loading?: boolean;
  total?: number;
  pageSize?: number;
}>();

const isLastPage = computed(() => {
  if (props.total !== undefined && props.pageSize !== undefined) {
    return props.page * props.pageSize >= props.total;
  }
  // Fallback: if data length is less than pageSize (assuming default 10 if not provided), it's likely the last page
  // But better to rely on total/pageSize
  return props.data.length < (props.pageSize || 10);
});

defineEmits(['edit', 'delete', 'page-change']);
</script>

<style scoped lang="sass">
.admin-table-container
  flex: 1
  overflow: auto
  padding: 20px
  background: rgba(255, 255, 255, 0.02)
  border-radius: 8px

.admin-table
  width: 100%
  border-collapse: collapse
  color: #ddd

  th, td
    padding: 12px 16px
    text-align: left
    border-bottom: 1px solid rgba(255, 255, 255, 0.1)

  th
    font-weight: 600
    color: #57AAB4

  tr:hover
    background: rgba(255, 255, 255, 0.05)

.table-img
    width: 50px
    height: 50px
    object-fit: cover
    border-radius: 4px

.actions-cell
  display: flex
  gap: 10px

.btn-icon
  padding: 4px 8px
  border: 1px solid rgba(255, 255, 255, 0.2)
  background: transparent
  color: #ccc
  border-radius: 4px
  cursor: pointer
  font-size: 0.8rem
  transition: all 0.2s
  
  &:hover
    background: rgba(255, 255, 255, 0.1)
    color: #fff
    
  &.delete:hover
    border-color: #ff6b6b
    color: #ff6b6b

.empty-state
  text-align: center
  padding: 40px
  color: rgba(255, 255, 255, 0.4)

.pagination
  display: flex
  justify-content: flex-end
  align-items: center
  padding-top: 20px
  gap: 15px
  color: #ccc
  
  button
    padding: 6px 12px
    background: rgba(255, 255, 255, 0.1)
    border: none
    color: #fff
    border-radius: 4px
    cursor: pointer
    &:disabled
      opacity: 0.5
      cursor: not-allowed
    &:hover:not(:disabled)
      background: #57AAB4
</style>
