import { createApp } from 'vue'
import App from './App.vue'
//import router to install it to my app
import router from './router'
//global css (colors, fonts, base styles)
import './css/style.css'

const app = createApp(App)

app.use(router)
app.mount('#app')
