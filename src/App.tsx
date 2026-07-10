import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import AIChatAssistant from './components/AIChatAssistant';

// Import Pages
import Home from './pages/Home';
import Search from './pages/Search';
import Detail from './pages/Detail';
import Discover from './pages/Discover';
import Dashboard from './pages/Dashboard';
import AIMatch from './pages/AIMatch';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Community from './pages/Community';

function MainAppLayout() {
  const { user } = useApp();
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);

  // Custom premium cursor coordinates tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button') || target.closest('a') || target.closest('[role="button"]')) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#03000a] text-white selection:bg-purple-600 selection:text-white overflow-x-hidden">
      
      {/* Premium custom cursor (Desktop only) */}
      <div 
        className="hidden md:block fixed w-8 h-8 rounded-full pointer-events-none z-[9999] transition-transform duration-150 -translate-x-1/2 -translate-y-1/2 border border-purple-500/50 mix-blend-screen"
        style={{ 
          left: `${cursorPos.x}px`, 
          top: `${cursorPos.y}px`,
          transform: `translate(-50%, -50%) scale(${isHovered ? 1.5 : 1})`,
          backgroundColor: isHovered ? 'rgba(139, 92, 246, 0.15)' : 'transparent'
        }}
      />
      <div 
        className="hidden md:block fixed w-1.5 h-1.5 bg-purple-500 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2"
        style={{ 
          left: `${cursorPos.x}px`, 
          top: `${cursorPos.y}px`
        }}
      />

      {/* Shared Translucent Navigation */}
      <Navbar />

      {/* Pages Router Outlets */}
      <div className="pt-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/detail/:type/:id" element={<Detail />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/ai-match" element={<AIMatch />} />
          <Route path="/community" element={<Community />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {/* Shared Floating AI Chat Companion */}
      <AIChatAssistant />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppProvider>
        <MainAppLayout />
      </AppProvider>
    </Router>
  );
}
