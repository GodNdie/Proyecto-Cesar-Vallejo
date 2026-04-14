import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// 1. Estilos (Ya lo tenías)
import 'bootstrap/dist/css/bootstrap.min.css'; 

// 2. ⚠️ AGREGA ESTAS DOS LÍNEAS NUEVAS AQUÍ ABAJO 👇
import * as bootstrap from 'bootstrap'; 
window.bootstrap = bootstrap; // Esto permite usar "new window.bootstrap.Modal"

import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)