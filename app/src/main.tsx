import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import './styles.css'
import './page-look.css'
import { AppProvider } from './app'
import { Stage } from './demo/Stage'

createRoot(document.getElementById('root')!).render(<StrictMode><AppProvider><Stage /></AppProvider></StrictMode>)
