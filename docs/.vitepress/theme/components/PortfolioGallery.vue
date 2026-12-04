<script setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import ReflectiveCard from './ReflectiveCard.vue'

// Projects come from the page frontmatter (docs/portfolio.md), so adding a
// card only means adding an entry there. Entries with `draft: true` are hidden.
const { frontmatter, isDark } = useData()

const title = computed(() => frontmatter.value.portfolioTitle || '个人 AI Coding 作品集')
const subtitle = computed(() => frontmatter.value.portfolioSubtitle || '')
const projects = computed(() => (frontmatter.value.projects || []).filter(project => project && !project.draft))
// Two card types: projects with a screenshot get a cover card; the rest get a
// compact text card. They sit in separate grids so every row has one height.
const mediaProjects = computed(() => projects.value.filter(project => project.image))
const textProjects = computed(() => projects.value.filter(project => !project.image))

// Bottom-right icon. Set `icon` on a project to override; otherwise:
//   github.com link → github, any other link → link, no link → cube.
// `icon` accepts: github | link | cube | none | an image path (/images/xxx.svg)
const STROKE = { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
const ICON_PATHS = {
  github: {
    fill: 'currentColor',
    d: 'M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z',
  },
  link: { ...STROKE, d: 'M14 4h6v6M20 4 10 14M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5' },
  cube: { ...STROKE, d: 'M12 3 4 7v10l8 4 8-4V7l-8-4Zm0 0v18M4 7l8 4 8-4' },
}
const ICON_TITLES = { github: '在 GitHub 查看', link: '打开链接', cube: '暂无公开仓库' }

function iconFor(project) {
  if (project.icon) return project.icon
  if (!project.link) return 'cube'
  return /github\.com/i.test(project.link) ? 'github' : 'link'
}

function resolveImage(src) {
  if (!src) return ''
  return src.startsWith('/') ? withBase(src) : src
}
</script>

<template>
  <section class="portfolio">
    <header class="portfolio__head">
      <p class="portfolio__eyebrow">AI Coding Portfolio</p>
      <h1 class="portfolio__title">{{ title }}</h1>
      <p v-if="subtitle" class="portfolio__subtitle">{{ subtitle }}</p>
    </header>

    <!-- Projects with a screenshot: cover card -->
    <div v-if="mediaProjects.length" class="portfolio__grid">
      <ReflectiveCard
        v-for="(project, index) in mediaProjects"
        :key="project.name"
        class="portfolio-card is-media"
        :href="project.link || ''"
        :theme="isDark ? 'dark' : 'light'"
        glass
        preset="glass"
        :intro-delay="index * 90"
        :radius="20"
        :tilt-strength="7"
      >
        <div class="card__cover">
          <img :src="resolveImage(project.image)" :alt="project.name" loading="lazy" draggable="false" />
        </div>

        <div class="card__body">
          <h3 class="card__name">{{ project.name }}</h3>
          <p v-if="project.description" class="card__desc">{{ project.description }}</p>
        </div>

        <div class="card__footer">
          <div v-if="project.tags?.length" class="card__tags">
            <span v-for="tag in project.tags" :key="tag" class="card__tag">{{ tag }}</span>
          </div>
          <span
            v-if="iconFor(project) !== 'none'"
            class="card__tile"
            :class="{ 'is-muted': !project.link }"
            :title="ICON_TITLES[iconFor(project)] || ''"
          >
            <img
              v-if="!ICON_PATHS[iconFor(project)]"
              :src="resolveImage(iconFor(project))"
              alt=""
              class="card__icon-img"
              draggable="false"
            />
            <svg v-else viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path v-bind="ICON_PATHS[iconFor(project)]" />
            </svg>
          </span>
        </div>
      </ReflectiveCard>
    </div>

    <!-- Projects without a screenshot: compact text card -->
    <div v-if="textProjects.length" class="portfolio__grid portfolio__grid--text">
      <ReflectiveCard
        v-for="(project, index) in textProjects"
        :key="project.name"
        class="portfolio-card is-text"
        :href="project.link || ''"
        :theme="isDark ? 'dark' : 'light'"
        glass
        preset="glass"
        :intro-delay="(mediaProjects.length + index) * 90"
        :radius="20"
        :tilt-strength="7"
      >
        <div class="card__top">
          <div v-if="project.tags?.length" class="card__tags">
            <span v-for="tag in project.tags" :key="tag" class="card__tag">{{ tag }}</span>
          </div>
          <span
            v-if="iconFor(project) !== 'none'"
            class="card__tile"
            :class="{ 'is-muted': !project.link }"
            :title="ICON_TITLES[iconFor(project)] || ''"
          >
            <img
              v-if="!ICON_PATHS[iconFor(project)]"
              :src="resolveImage(iconFor(project))"
              alt=""
              class="card__icon-img"
              draggable="false"
            />
            <svg v-else viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path v-bind="ICON_PATHS[iconFor(project)]" />
            </svg>
          </span>
        </div>

        <div class="card__bottom">
          <h3 class="card__name is-lg">{{ project.name }}</h3>
          <p v-if="project.description" class="card__desc is-long">{{ project.description }}</p>
        </div>
      </ReflectiveCard>
    </div>
  </section>
</template>

<style scoped>
.portfolio {
  position: relative;
  z-index: 1;
  max-width: 1152px;
  margin: 0 auto;
  padding: 48px 24px 64px;
}

@media (min-width: 768px) {
  .portfolio {
    padding: 72px 48px 80px;
  }
}

@media (min-width: 960px) {
  .portfolio {
    padding: 80px 64px 96px;
  }
}

.portfolio__head {
  margin-bottom: 40px;
}

.portfolio__eyebrow {
  margin: 0 0 10px;
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.portfolio__title {
  margin: 0;
  font-size: 36px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.portfolio__subtitle {
  margin: 14px 0 0;
  max-width: 640px;
  color: var(--vp-c-text-2);
  font-size: 16px;
  line-height: 1.8;
}

@media (min-width: 960px) {
  .portfolio__title {
    font-size: 48px;
  }
}

/* Match the home hero palette (light mode sits on the Grainient background) */
@media (min-width: 768px) {
  html:not(.dark) .portfolio__eyebrow {
    color: #4c1d95;
  }

  html:not(.dark) .portfolio__title {
    color: #1a1a1a;
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.25), 0 4px 24px rgba(255, 255, 255, 0.15);
  }

  html:not(.dark) .portfolio__subtitle {
    color: rgba(255, 255, 255, 0.92);
    text-shadow: 0 1px 12px rgba(76, 29, 149, 0.25);
  }
}

/* Columns stretch to the container (no fixed max width), so a row never
   leaves a hole on the right; rows are equal height. */
.portfolio__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
}

@media (min-width: 640px) {
  .portfolio__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .portfolio__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Cover: the screenshot, inset from the card edge like a framed panel. */
.card__cover {
  position: relative;
  flex: none;
  margin: -8px -8px 0;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: inset 0 0 0 1px var(--rc-tile-edge);
}

.card__cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  pointer-events: none;
}

.card__body {
  padding-top: 16px;
}

.card__name {
  margin: 0;
  color: var(--rc-ink);
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.35;
  text-wrap: balance;
}

.card__desc {
  margin: 6px 0 0;
  color: var(--rc-muted);
  font-size: 14px;
  line-height: 1.6;
  text-wrap: pretty;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Text card: tags + icon tile on top, title and description anchored to the
   bottom-left with a larger title. */
.portfolio__grid + .portfolio__grid {
  margin-top: 24px;
}

.portfolio-card.is-text {
  min-height: 200px;
}

.portfolio-card.is-text :deep(.reflective-card__content) {
  padding: 22px 24px 24px;
}

.card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.card__top .card__tags {
  padding-top: 7px;
}

.card__bottom {
  margin-top: auto;
  padding-top: 24px;
}

.card__name.is-lg {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.card__desc.is-long {
  margin-top: 8px;
  -webkit-line-clamp: 3;
}

.card__footer {
  display: flex;
  flex: none;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 16px;
}

.card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.card__tag {
  padding: 1px 9px;
  border-radius: 999px;
  border: 1px solid var(--rc-tile-edge);
  background: var(--rc-tile);
  color: var(--rc-muted);
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}

.card__tile {
  position: relative;
  box-sizing: border-box;
  display: flex;
  width: 36px;
  height: 36px;
  flex: none;
  margin-left: auto;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--rc-tile);
  box-shadow: var(--rc-tile-shadow);
  color: var(--rc-ink);
}

.card__tile.is-muted {
  color: var(--rc-muted);
}

.card__icon-img {
  width: 20px;
  height: 20px;
  object-fit: contain;
  pointer-events: none;
}

.card__tile::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow:
    inset 0 0 0 1px var(--rc-tile-edge),
    inset 0 1px 0 var(--rc-tile-highlight);
  pointer-events: none;
}

/* Mobile has no Grainient/Beams background (see useIsMobile), so frosted
   glass would sit on a plain page and vanish: give it a solid surface. */
@media (max-width: 767px) {
  .portfolio__grid .portfolio-card.is-glass :deep(.reflective-card__body) {
    background: var(--vp-c-bg-soft);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    box-shadow: none;
  }

  .portfolio__grid .portfolio-card.is-glass :deep(.reflective-card__rim) {
    box-shadow: inset 0 0 0 1px var(--vp-c-divider);
  }
}
</style>
