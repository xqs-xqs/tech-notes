import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
// import { withSidebar } from 'vitepress-sidebar'

const vitePressConfig = defineConfig({
  base: '/tech-notes/',
  lang: 'zh-CN',
  title: "Felix's Digital Garden",
  description: "Personal tech notes on everything I'm interested in.",
  // 当设置为 true 时，VitePress 将从 URL 中删除 .html 后缀
  cleanUrls: true,
  // 是否使用 Git 获取每个页面的最后更新时间戳
  lastUpdated: true,

  // 网站图标
  // type 告诉浏览器：这个 favicon 文件的 MIME 类型 是 SVG 图片
  // 如果设置了 base，要使用 /base/favicon.ico，否则浏览器会找不到对应的路径
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/tech-notes/favicon.svg' }],
    // 文档页样式预设，改下面 script 里引号中的值即可切换（样式在 theme/custom.css）：
    // sidebarActive 侧栏"当前页"：
    //   'brand'    F1 白色玻璃药丸 + 品牌色文字（默认）
    //   'bar'      F3 白色玻璃药丸 + 主文字色 + 左侧品牌色竖条
    // topbar 顶栏质感：
    //   'glass'    T5 透明磨砂玻璃，正文滚过顶栏下方时被模糊（默认）
    //   'liquid'   T2 液态玻璃，同款材质，但顶栏下方垫极光底色、不透出正文
    //   'clear'    T1 清透玻璃，更透的白 + 顶部高光
    //   'grain'    T3 磨砂颗粒，细噪点纹理
    // outline 右侧"本页目录"：
    //   'pill'     O2 当前标题用侧栏同款白色玻璃胶囊（默认）
    //   'text'     O1 只加强字号和颜色，保留 VitePress 的品牌色竖线
    //   'timeline' O4 竖线串圆点，当前标题为实心点
    // backtop 右下角"回到顶部"（样式在 theme/components/BackToTop.vue）：
    //   'pill'     B3 玻璃胶囊：箭头 + "回到顶部" + 阅读百分比，底部细进度条（默认）
    //   'square'   B2 玻璃圆角方块 + 沿边框走的进度条
    ['script', {}, `Object.assign(document.documentElement.dataset, { sidebarActive: 'brand', topbar: 'glass', outline: 'pill', backtop: 'pill' })`]
  ],

  // 开启 markdown 文件中数学公式的渲染
  markdown: {
    math: true
  },

  themeConfig: {
    // 顶部导航 = 知识库切换器
    nav: [
      { text: '首页', link: '/' },
      { text: '工程实践', link: '/engineering/', activeMatch: '/engineering/' },
      { text: 'AI 应用与学习', link: '/ai/', activeMatch: '/ai/' },
      // { text: '计算机基础', link: '/cs/', activeMatch: '/cs/' },
      { text: '思考与随笔', link: '/thoughts/', activeMatch: '/thoughts/' },
      { text: '知识探索', link: '/exploration/', activeMatch: '/exploration/' },
      // 后续新增分类，按下面格式加一行就行：
      // { text: 'Agent', link: '/agent/', activeMatch: '/agent/' },
      // { text: 'Python', link: '/python/', activeMatch: '/python/' },
      // { text: '数据库', link: '/database/', activeMatch: '/database/' },
    ],

    // 根据页面路径显示不同的侧边栏，同时多分组 sidebar
    sidebar: {
      '/cs/': [
        {
          text: '数据结构',
          collapsed: false,
          items: [
            { text: '主题总览', link: '/cs/data-structures/' }
          ]
        },
        {
          text: '算法',
          collapsed: false,
          items: [
            { text: '主题总览', link: '/cs/algorithms/' },
            { text: '动态规划基本模型', link: '/cs/algorithms/dynamic-programming' }
          ]
        },
        {
          text: '操作系统',
          collapsed: false,
          items: [
            { text: '主题总览', link: '/cs/os/' }
          ]
        },
        {
          text: '计算机网络',
          collapsed: false,
          items: [
            { text: '主题总览', link: '/cs/networking/' }
          ]
        },
        {
          text: '计算机组成原理',
          collapsed: false,
          items: [
            { text: '主题总览', link: '/cs/computer-organization/' }
          ]
        }
      ],

      '/engineering/': [
        // {
        //   text: '新手入门',
        //   collapsed: false,
        //   items: [
        //     { text: '工程实践导览', link: '/engineering/' },
        //     { text: '我的博客项目介绍', link: '/engineering/blog-intro' }
        //   ]
        // },
        {
          text: 'VitePress',
          collapsed: false,
          items: [
            {
              text: '从零搭建 VitePress 技术博客踩坑全记录',
              link: '/engineering/vitepress/vitepress-deployment-pitfalls'
            },
            {
              text: '搭建 VitePress 博客完整指南',
              link: '/engineering/vitepress/vitepress-full-guide'
            },
            {
              text: 'VitePress 与语雀的区别及使用',
              link: '/engineering/vitepress/vitepress-vs-yuque'
            }
          ]
        },
        {
          text: '工具箱',
          collapsed: false,
          items: [
            { text: '主题总览', link: '/engineering/toolbox/' }
          ]
        }
      ],

      '/ai/': [
        {
          text: 'RAG 检索增强生成',
          collapsed: false,
          items: [
            {
              text: 'ANN 近似最近邻搜索入门',
              link: '/ai/rag/ann-guide-for-vector-retrieval'
            }
          ]
        },
        {
          text: 'Agent 设计与实现',
          collapsed: true,
          items: [
            { text: '主题总览', link: '/ai/agent/' }
          ]
        },
        {
          text: 'AI Coding',
          collapsed: false,
          items: [
            { text: '主题总览', link: '/ai/ai-coding/' },
            {
              text: 'AI 协作原则与实践方法论',
              link: '/ai/ai-coding/ai-collaboration-principles'
            },
            {
              text: 'AI Coding 随笔录',
              link: '/ai/ai-coding/ai-coding-essays'
            },
            {
              text: '如何稳定复现流程为 Skill 或 Prompt',
              link: '/ai/ai-coding/stable-skill-and-prompt'
            },
            {
              text: '如何高效的阅读 AI 的输出',
              link: '/ai/ai-coding/reading-ai-output-efficiently'
            }
          ]
        }
      ],

      '/exploration/': [
        {
          text: '网络与安全',
          collapsed: false,
          items: [
            {
              text: '无线网络中的对抗性防御综述',
              link: '/exploration/network-and-security/adversarial-defenses-in-wireless-networks'
            },
            {
              text: '端到端加密聊天项目复盘与沉淀',
              link: '/exploration/network-and-security/e2ee-chat-project-retrospective'
            },
            {
              text: '网络安全入门三部曲',
              link: '/exploration/network-and-security/network-security-trilogy'
            }
          ]
        },
        {
          text: '读书笔记',
          collapsed: true,
          items: [
            { text: '主题总览', link: '/exploration/reading-notes/' }
          ]
        },
        {
          text: '跨领域探索',
          collapsed: true,
          items: [
            { text: '主题总览', link: '/exploration/cross-domain/' }
          ]
        }
      ]
    },


    // 社交媒体链接
    socialLinks: [
      { icon: 'github', link: 'https://github.com/xqs-xqs/tech-notes' }
    ],

    // logo 设置
    siteTitle: '🌱 Felix\'s Digital Garden',

    // 渲染大纲，以及设置显示的层级
    outline: { 
      label: '本页目录', 
      level: [2, 3] 
    },
    docFooter: { 
      prev: '上一页', 
      next: '下一页' 
    },
    lastUpdated: { 
      text: '最后更新于' 
    },
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '返回顶部',
    externalLinkIcon: true,

    footer: {
      message: 'Code under Apache 2.0 · Content under CC BY-NC-ND 4.0',
      copyright: 'Copyright © 2026 <a href="https://github.com/xqs-xqs">Felix</a>'
    },

    editLink: {
      pattern: 'https://github.com/xqs-xqs/tech-notes/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档', 
            buttonAriaLabel: '搜索文档' 
          },
          modal: {
            noResultsText: '无法找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: { 
              selectText: '选择', 
              navigateText: '切换', 
              closeText: '关闭' 
            }
          }
        }
      }
    }
  }

  
})

// // 自动扫描每个知识库文件夹生成侧边栏
// // 以后加新分类只要在下面 sidebarConfigs 数组里加一项
// const sidebarConfigs = [
//   {
//     documentRootPath: 'docs',
//     scanStartPath: 'engineering',
//     basePath: '/engineering/',
//     resolvePath: '/engineering/',
//     useTitleFromFileHeading: true,    // 用 .md 里第一个 # 标题作为侧边栏文字
//     useFolderTitleFromIndexFile: true, // 文件夹有 index.md 就用它的标题
//     collapsed: false,                  // 文件夹默认展开
//     collapseDepth: 2,                  // 第二层及更深默认折叠
//     sortMenusByName: true,
//     excludeFiles: ['index.md'],        // 不把 index.md 单独列出来（它是分类首页）
//   },
//   // 以后增加新分类，照这个格式复制一份：
//   // {
//   //   documentRootPath: 'docs',
//   //   scanStartPath: 'agent',
//   //   basePath: '/agent/',
//   //   resolvePath: '/agent/',
//   //   useTitleFromFileHeading: true,
//   //   useFolderTitleFromIndexFile: true,
//   //   collapsed: false,
//   //   collapseDepth: 2,
//   //   sortMenusByName: true,
//   //   excludeFiles: ['index.md'],
//   // },
// ]

// VitePress 配置文件必须最终导出
// export default withSidebar(vitePressConfig, sidebarConfigs)
export default withMermaid(vitePressConfig)