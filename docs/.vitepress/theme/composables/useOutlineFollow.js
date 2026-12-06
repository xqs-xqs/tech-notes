import { onMounted, onUnmounted } from 'vue'
import { onContentUpdated } from 'vitepress'

// Keeps a long "本页目录" outline in step with the article.
//
// The outline's heading list scrolls inside its card (see custom.css).
// VitePress moves the "active" class to the current heading as the page
// scrolls, but never scrolls the list itself, so the current heading can
// drift out of view. This:
//   - scrolls the list so the active heading stays clear of its edges
//     (and so out of the fades), moving only once it gets close;
//   - pauses for a moment after the reader scrolls the list by hand, so
//     it doesn't fight them;
//   - sets --outline-fade-top / -bottom (0 or 1) so the list's edges
//     fade only where more headings are hidden beyond them;
//   - shifts VitePress' brand marker (the "text" preset) by the list's
//     scroll offset, since VitePress places it as if the list never
//     scrolled, and hides it while its heading is scrolled out of view.

const EDGE = 56 // keep the active heading this far inside the list (px)
const USER_PAUSE = 1500 // ms to hold off after a manual scroll

export function useOutlineFollow() {
  let nav = null
  let list = null
  let observer = null
  let lastUserScroll = 0
  let frame = 0

  const markUser = () => { lastUserScroll = Date.now() }

  function updateFades() {
    if (!list) return
    const top = list.scrollTop > 1
    const bottom = list.scrollTop + list.clientHeight < list.scrollHeight - 1
    list.style.setProperty('--outline-fade-top', top ? '0' : '1')
    list.style.setProperty('--outline-fade-bottom', bottom ? '0' : '1')
  }

  function updateMarker() {
    const marker = nav && nav.querySelector('.outline-marker')
    if (!marker || !list) return
    marker.style.translate = `0 ${-list.scrollTop}px`
    // VitePress puts the marker 39px below the active link's offsetTop:
    // 32px of title line height plus the link's 7px top padding.
    const y = marker.offsetTop - list.scrollTop
    const inView = y >= list.offsetTop - 4 && y + marker.offsetHeight <= list.offsetTop + list.clientHeight + 4
    marker.style.visibility = inView ? '' : 'hidden'
  }

  function follow() {
    if (!list) return
    const active = list.querySelector('.outline-link.active')
    if (!active || list.scrollHeight <= list.clientHeight) return
    if (Date.now() - lastUserScroll < USER_PAUSE) return
    const listRect = list.getBoundingClientRect()
    const linkRect = active.getBoundingClientRect()
    const top = linkRect.top - listRect.top + list.scrollTop
    const bottom = top + linkRect.height
    // Once it gets within EDGE of either end, bring it back to a third of
    // the way down: the headings ahead stay in view, and the list moves
    // in a few larger steps rather than nudging along every heading.
    if (top < list.scrollTop + EDGE || bottom > list.scrollTop + list.clientHeight - EDGE) {
      list.scrollTo({ top: Math.max(0, top - list.clientHeight / 3), behavior: 'smooth' })
    }
  }

  function onListScroll() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => { updateFades(); updateMarker() })
  }

  function detach() {
    observer?.disconnect()
    observer = null
    if (list) {
      list.removeEventListener('scroll', onListScroll)
      list.removeEventListener('wheel', markUser)
      list.removeEventListener('touchmove', markUser)
      list.removeEventListener('pointerdown', markUser)
    }
    nav = list = null
  }

  function attach() {
    detach()
    nav = document.querySelector('.VPDoc .aside .VPDocAsideOutline')
    list = nav && nav.querySelector('.root')
    if (!nav || !list) return
    list.addEventListener('scroll', onListScroll, { passive: true })
    list.addEventListener('wheel', markUser, { passive: true })
    list.addEventListener('touchmove', markUser, { passive: true })
    list.addEventListener('pointerdown', markUser, { passive: true })
    // The active class moves (and headings change) without a re-render
    // of the list element, so watch the outline for both.
    observer = new MutationObserver(() => {
      follow()
      updateFades()
      updateMarker()
    })
    // Only class changes: VitePress sets the marker's position in the
    // same step as the active class, and the styles this sets itself
    // must not re-trigger the observer.
    observer.observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
    updateFades()
    updateMarker()
    follow()
  }

  // The outline renders its headings a tick after the page content.
  const schedule = () => requestAnimationFrame(() => requestAnimationFrame(attach))

  onMounted(() => {
    schedule()
    window.addEventListener('resize', updateFades, { passive: true })
  })
  onContentUpdated(schedule)
  onUnmounted(() => {
    detach()
    window.removeEventListener('resize', updateFades)
  })
}
