import { createApp } from 'vue'
import App from './App.vue'
//import router to install it to my app
import router from './router'

const app = createApp(App)

app.use(router)
app.mount('#app')
