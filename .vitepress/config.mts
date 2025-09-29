import { defineConfig } from 'vitepress';
import { calculateSidebar } from './calsidebar';

export default defineConfig({
  lang: 'zh-CN',
  srcDir: 'docs',
  outDir: './public',

  title: '写一些东西',
  description: '不知道能不能写出来什么',
  base: '/essays/',
  
  themeConfig: {
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium',
      },
    },
    sidebar: {
      '/': [],
      '/stories/': calculateSidebar('stories', 'docs'),
    },
  },
});
