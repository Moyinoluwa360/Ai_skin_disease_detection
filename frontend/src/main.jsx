import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-dom/client' // Oops, React router v6
// wait, I can just use Router in App.jsx or main.jsx.
import App from './App.jsx'
import { GlobalStyles } from './styles/GlobalStyles.js'
import { AuthProvider } from './context/AuthContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlobalStyles />
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
