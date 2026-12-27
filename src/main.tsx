import '@fontsource-variable/lexend';
import '@fontsource-variable/jetbrains-mono';
import './style.css';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(<App />);
