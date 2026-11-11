import DefaultTheme from 'vitepress/theme'
import Layout from './components/Layout.vue'
import PortfolioGallery from './components/PortfolioGallery.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('PortfolioGallery', PortfolioGallery)
  },
}
