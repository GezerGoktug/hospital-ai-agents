import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { TooltipProvider } from './components/ui/tooltip.tsx'
import { BrowserRouter } from "react-router-dom";
import QueryClientProvider from './providers/QueryClientProvider.tsx'
import { Toaster } from "@/components/ui/sonner"

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider>
    <BrowserRouter>
      <TooltipProvider>
        <Toaster />
        <App />
      </TooltipProvider>
    </BrowserRouter>
  </QueryClientProvider>
)
