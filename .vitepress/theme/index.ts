import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import HomePage from './components/HomePage.vue'
import GameLibrary from './components/GameLibrary.vue'
import StoryPlayer from './components/StoryPlayer.vue'
import NotesIndex from './components/NotesIndex.vue'
import GuidesLibrary from './components/GuidesLibrary.vue'
import ResourcesPage from './components/ResourcesPage.vue'
import ListsPage from './components/ListsPage.vue'
import LegalPage from './components/LegalPage.vue'
import MapTool from './components/MapTool.vue'
import MapToolPage from './components/MapToolPage.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp(ctx: any) {
    DefaultTheme.enhanceApp?.(ctx)
    ctx.app.component('HomePage', HomePage)
    ctx.app.component('GameLibrary', GameLibrary)
    ctx.app.component('StoryPlayer', StoryPlayer)
    ctx.app.component('NotesIndex', NotesIndex)
    ctx.app.component('GuidesLibrary', GuidesLibrary)
    ctx.app.component('ResourcesPage', ResourcesPage)
    ctx.app.component('ListsPage', ListsPage)
    ctx.app.component('LegalPage', LegalPage)
    ctx.app.component('MapTool', MapTool)
    ctx.app.component('MapToolPage', MapToolPage)
  }
}
