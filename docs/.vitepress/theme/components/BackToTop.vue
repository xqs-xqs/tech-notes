<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const scrollY = ref(0)
const rippleKey = ref(0)
const showRipple = ref(false)

const isVisible = computed(() => scrollY.value > 300)

const progress = computed(() => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  if (maxScroll <= 0) return 0
  return Math.min(scrollY.value / maxScroll, 1)
})

// The square's outline uses pathLength="100", so the dash offset is
// simply the unread percentage.
const dashOffset = computed(() => 100 * (1 - progress.value))
const percent = computed(() => `${Math.round(progress.value * 100)}%`)

function onScroll() {
  scrollY.value = window.scrollY
}

function handleClick() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  rippleKey.value++
  showRipple.value = true
  setTimeout(() => { showRipple.value = false }, 500)
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <!--
    样式预设由 <html data-backtop> 决定（在 config.mts head 里设置）：
      pill   B3 玻璃胶囊：箭头 + "回到顶部" + 阅读百分比，底部细进度条（默认）
      square B2 玻璃圆角方块 + 沿边框走的进度条
    两套结构都渲染出来，由 CSS 按预设显示其中一套。
  -->
  <Transition name="back-to-top">
    <button
      v-if="isVisible"
      class="back-to-top-btn"
      aria-label="返回顶部"
      @click="handleClick"
    >
      <svg class="btt-square" viewBox="0 0 44 44" aria-hidden="true">
        <!-- Rounded square, starting at the top centre and running clockwise -->
        <path
          d="M22 1H30A13 13 0 0 1 43 14V30A13 13 0 0 1 30 43H14A13 13 0 0 1 1 30V14A13 13 0 0 1 14 1Z"
          pathLength="100"
          :style="{ strokeDashoffset: dashOffset }"
        />
      </svg>
      <svg class="btt-arrow" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
      <span class="btt-label">回到顶部</span>
      <span class="btt-percent">{{ percent }}</span>
      <span class="btt-bar" :style="{ transform: `scaleX(${progress})` }" />
      <span
        v-if="showRipple"
        :key="rippleKey"
        class="btt-ripple"
      />
    </button>
  </Transition>
</template>

<style>
/* Not scoped: the presets hang off <html data-backtop>. */

/* ── Shared: the glass of the sidebar and outline cards ── */
.back-to-top-btn {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--doc-glass-edge);
  background: var(--doc-glass);
  box-shadow: var(--doc-glass-shadow);
  -webkit-backdrop-filter: var(--doc-glass-blur);
  backdrop-filter: var(--doc-glass-blur);
  color: var(--vp-c-text-1);
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s, background-color 0.2s;
}

/* Doc pages: sit in the bento grid's bottom-right corner, flush with the
   outline card's right edge and the sidebar card's bottom edge. */
@media (min-width: 960px) {
  body:has(.Layout > .VPSidebar) .back-to-top-btn {
    right: calc(var(--doc-gutter) + var(--doc-gap));
    bottom: var(--doc-gap);
  }
}

/* 960–1279px: no outline column, so the button floats over the article
   card; tuck it in from the card's right edge. */
@media (min-width: 960px) and (max-width: 1279px) {
  body:has(.Layout > .VPSidebar) .back-to-top-btn {
    right: calc(var(--doc-gap) + 16px);
  }
}

@media (max-width: 639px) {
  .back-to-top-btn {
    right: 16px;
    bottom: 16px;
  }
}

.back-to-top-btn:hover {
  border-color: var(--vp-c-brand-1);
}

.back-to-top-btn .btt-arrow {
  position: relative;
  flex: none;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.2s ease;
}

.back-to-top-btn:hover .btt-arrow {
  transform: translateY(-2px);
}

.back-to-top-btn .btt-square {
  position: absolute;
  inset: -1px;
  display: none;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  overflow: visible;
  pointer-events: none;
}

.back-to-top-btn .btt-square path {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 100;
  transition: stroke-dashoffset 0.1s linear;
}

.back-to-top-btn .btt-label,
.back-to-top-btn .btt-percent,
.back-to-top-btn .btt-bar {
  display: none;
}

.back-to-top-btn .btt-ripple {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--vp-c-brand-soft);
  animation: btt-ripple 0.5s ease-out forwards;
  pointer-events: none;
}

@keyframes btt-ripple {
  from { transform: scale(0); opacity: 0.7; }
  to   { transform: scale(1); opacity: 0; }
}

/* ── B3 pill (default): arrow, label, percentage, thin bar along the bottom ── */
:root:not([data-backtop="square"]) .back-to-top-btn {
  height: 40px;
  padding: 0 16px 0 13px;
  gap: 7px;
  border-radius: 20px;
  font: 500 13.5px/1 var(--vp-font-family-base);
}

:root:not([data-backtop="square"]) .back-to-top-btn .btt-arrow {
  width: 15px;
  height: 15px;
  stroke-width: 2.2;
}

:root:not([data-backtop="square"]) .back-to-top-btn .btt-label {
  position: relative;
  display: block;
}

:root:not([data-backtop="square"]) .back-to-top-btn .btt-percent {
  position: relative;
  display: block;
  min-width: 4ch;
  margin-left: 2px;
  color: var(--vp-c-text-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

:root:not([data-backtop="square"]) .back-to-top-btn .btt-bar {
  position: absolute;
  left: 0;
  bottom: 0;
  display: block;
  width: 100%;
  height: 2px;
  background: var(--vp-c-brand-1);
  transform-origin: left;
  transition: transform 0.1s linear;
}

/* ── B2 glass rounded square, progress running along the edge ── */
:root[data-backtop="square"] .back-to-top-btn {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  overflow: visible;
}

:root[data-backtop="square"] .back-to-top-btn .btt-square {
  display: block;
}

/* ── Show / hide ── */
.back-to-top-enter-active,
.back-to-top-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.back-to-top-enter-from,
.back-to-top-leave-to {
  opacity: 0;
  transform: scale(0.7);
}
</style>
