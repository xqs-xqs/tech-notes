---
# layout: home 复用首页的背景（HeroBeams / HeroGrainient）和悬浮药丸导航
layout: home
# 不套用 .vp-doc 的 markdown 样式，避免干扰卡片排版
markdownStyles: false
title: AI Coding 作品集

portfolioTitle: AI Coding 作品集
portfolioSubtitle: 

# 新增作品：复制一项并修改即可
# - name:        项目名（必填）
#   description: 一两句话介绍
#   image:       代表性图片（可选）。放在 docs/public/images/portfolio/ 下，写成 /images/portfolio/xxx.png
#   link:        GitHub 仓库地址（可选，没有就不写，卡片照常显示但不可点击）
#   tags:        标签（可选）
#   icon:        右下角图标（可选）。不写时自动判断：
#                  link 是 github.com → GitHub 图标；其他链接 → 外链箭头；没有 link → 正方体
#                可手动指定：github | link | cube | none（不显示），
#                或自定义图片路径，如 /images/portfolio/logo.svg
projects:
  - name: Felix's Digital Garden
    description: 基于 VitePress 的个人技术笔记仓库。
    link: https://github.com/xqs-xqs/tech-notes
    
  - name: 待整理
    description: 
    
---

<PortfolioGallery />
