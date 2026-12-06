<script setup>
import DefaultTheme from 'vitepress/theme'
import BackToTop from './BackToTop.vue'
import HeroBeams from './HeroBeams.vue'
import HeroGrainient from './HeroGrainient.vue'
import TextType from './TextType.vue'
import SpecularButton from './SpecularButton.vue'
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { useIsMobile } from '../composables/useIsMobile'
import { useOutlineFollow } from '../composables/useOutlineFollow'

const { frontmatter, isDark } = useData()
const isMobile = useIsMobile()
useOutlineFollow()

// SpecularButton palettes, matched to each home background:
// - light desktop: frosted white glass over the pink/violet Grainient
// - dark desktop: faint smoke glass over the black Beams
// - mobile (plain VitePress background, no WebGL): soft neutral pill
const heroButton = computed(() => {
  if (isDark.value) {
    return { tint: '#ffffff', tintOpacity: 0.08, blur: 10, textColor: '#f4f4f5', lineColor: '#ffffff', baseColor: '#a1a1aa' }
  }
  if (isMobile.value) {
    return { tint: '#ede9fe', tintOpacity: 0.7, blur: 0, textColor: '#4c1d95', lineColor: '#8b5cf6', baseColor: '#c4b5fd' }
  }
  return { tint: '#ffffff', tintOpacity: 0.22, blur: 10, textColor: '#ffffff', lineColor: '#ffffff', baseColor: '#f5f3ff' }
})
</script>

<template>
  <DefaultTheme.Layout>
    <template #home-hero-before>
      <HeroBeams />
      <HeroGrainient />
    </template>
    <template #home-hero-info-before>
      <TextType
        :texts="[`Felix's Digital Garden`]"
        class-name="hero-split-name"
        :typing-speed="75"
        :deleting-speed="50"
        :pause-duration="1500"
        :loop="false"
        :show-cursor="true"
        cursor-character="▎"
        :cursor-blink-duration="0.5"
        tag="h1"
      />
    </template>
    <template #home-hero-actions-after>
      <!-- Only on the real home page (portfolio.md also uses layout: home but has no hero) -->
      <div v-if="frontmatter.hero" class="hero-extra-action">
        <!--
          SpecularButton 调节说明（颜色按主题切换，在上方 script 的 heroButton 里改）
          ── 尺寸 ──
            size           hero 与旁边两个按钮同高（40px）；也可选 sm / md / lg
            radius         圆角（px）
          ── 流光亮度 ──
            intensity      流光整体亮度，越大越亮
            glow           光晕扩散强度，越大光晕越明显
            idle-intensity 鼠标不在附近时的亮度（0–1）；开启 auto-animate 后此项无效，按钮始终全亮
          ── 流光形状 ──
            shine-size     亮段长度（度数，按 360 一圈算），越大亮的那段越长
            shine-fade     亮段两端的渐隐长度，越大边缘越柔和
            thickness      流光线条粗细（px）
          ── 鼠标跟随 ──
            follow-mouse   开启后流光会朝鼠标方向滑动
            proximity      鼠标距按钮多少 px 内开始跟随并变亮
          ── 自动转动 ──
            auto-animate   开启后鼠标不在附近时流光沿边框自己转圈；鼠标靠近改为跟随，离开后继续转
            speed          转动速度（弧度/秒），0.35 约 18 秒一圈，0.7 约 9 秒一圈
        -->
        <SpecularButton
          :href="withBase('/portfolio')"
          size="hero"
          :radius="20"
          :tint="heroButton.tint"
          :tint-opacity="heroButton.tintOpacity"
          :blur="heroButton.blur"
          :text-color="heroButton.textColor"
          :line-color="heroButton.lineColor"
          :base-color="heroButton.baseColor"
          :intensity="1"
          :idle-intensity="0.45"
          :shine-size="8"
          :shine-fade="34"
          :thickness="1.2"
          :glow="1.4"
          follow-mouse
          :proximity="250"
          auto-animate
          :speed="0.35"
        >
          AI Coding 作品集
        </SpecularButton>
      </div>
    </template>
  </DefaultTheme.Layout>
  <BackToTop />
</template>
