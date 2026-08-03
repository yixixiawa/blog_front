import { useRouter } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

export interface NavItem {
  name: string
  label: string
  path: string
  icon: string
}

/**
 * 从路由器的后台路由子路由中生成导航项
 */
export function getBacksideNavItems(): NavItem[] {
  const router = useRouter()
  
  // 查找后台路由
  const backsideRoute = router.getRoutes().find(route => route.path === '/backside')
  
  if (!backsideRoute || !backsideRoute.children) {
    return []
  }

  // 从子路由和对应的 meta 文件生成导航项
  const navItems: NavItem[] = []

  for (const child of backsideRoute.children) {
    if (child.meta?.hidden) {
      continue
    }

    const childName = String(child.name || '')
    
    navItems.push({
      name: childName,
      label: (child.meta?.label as string) || formatLabel(childName),
      path: `/backside/${child.path}`,
      icon: (child.meta?.icon as string) || 'Document',
    })
  }

  return navItems
}

/**
 * 将路由名称转换为可读的标签（驼峰转中文）
 * 例如：articlemanage -> 文章管理
 */
function formatLabel(name: string): string {
  const labelMap: Record<string, string> = {
    articlemanage: '文章管理',
    tagmanage: '标签管理',
    imgmanage: '图片管理',
    usermanager: '用户管理',
  }
  return labelMap[name] || name
}
