import { type DefaultTheme } from 'vitepress'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

type SidebarItem = DefaultTheme.SidebarItem

type ExtendedSidebarItem = SidebarItem & {
  order?: number
}

export function calculateSidebar (folder: string, srcDir?: string): SidebarItem[] {
  const rootDir = path.join(process.cwd(), process.argv[3] || srcDir || ".", folder)

  if (!fs.existsSync(rootDir)) return []

  function extractFrontMatter (filePath: string) {
    const content = fs.readFileSync(filePath, 'utf-8')
    const { data } = matter(content) // 使用 gray-matter 解析 frontMatter
    return data
  }

  function extractTitle (filePath: string): string {
    const content = fs.readFileSync(filePath, 'utf-8')
    const match = content.match(/^#\s+(.*)/m) // 匹配首个一级标题
    return match ? match[1].trim() : path.basename(filePath, '.md') // 如果没有标题，使用文件名
  }

  function processDirectory (dir: string, base: string): SidebarItem[] {
    const result: ExtendedSidebarItem[] = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    // 先处理目录
    const directories = entries.filter(entry => entry.isDirectory())
    for (const entry of directories) {

      const fullPath = path.join(dir, entry.name)
      const relativePath = path.join(base, entry.name)

      // 检查是否存在 index.md
      const indexPath = path.join(fullPath, 'index.md')
      const hasIndex = fs.existsSync(indexPath)

      const item: ExtendedSidebarItem = {
        text: entry.name,
        collapsed: false
      }

      if (hasIndex) {
        const frontMatter = extractFrontMatter(indexPath)
        item.text = frontMatter.title || extractTitle(indexPath)

        if (frontMatter.content !== false) {
          item.link = `/${folder}/${relativePath.replace(
            /\\/g,
            '/'
          )}/index.html`
        }

        item.order = frontMatter.order || 0
      }

      // 处理子目录和文件
      const children = processDirectory(fullPath, relativePath)
      if (children.length > 0) {
        item.items = children
      }

      result.push(item)
    }

    // 然后处理文件
    const files = entries.filter(
      entry =>
        entry.isFile() &&
        entry.name.endsWith('.md') &&
        entry.name !== 'index.md'
    )

    for (const entry of files) {
      const relativePath = path.join(base, entry.name)
      const fullPath = path.join(dir, entry.name)

      const frontMatter = extractFrontMatter(fullPath)
      result.push({
        text: frontMatter.title || extractTitle(fullPath),
        link: `/${folder}/${relativePath
          .replace(/\\/g, '/')
          .replace(/\.md$/, '.html')}`,
        order: frontMatter.order || 0
      })
    }

    // 按 order 排序，order 高的排前面，没有 order 的排在后面
    result.sort((a, b) => (b.order || 0) - (a.order || 0))

    return result
  }

  return processDirectory(rootDir, '')
}
