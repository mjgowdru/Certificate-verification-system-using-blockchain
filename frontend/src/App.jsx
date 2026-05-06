import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, CheckCircle, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import UploadCertificate from './pages/UploadCertificate';
import Verification from './pages/Verification';

const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/upload" element={<UploadCertificate />} />
        <Route path="/verify" element={<Verification />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col relative overflow-hidden bg-luxury-black text-white">
        {/* Luxury Grid Background */}
        <div className="luxury-grid"></div>
        
        {/* Ambient Glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-luxury-gold/5 blur-[150px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-luxury-royalgold/5 blur-[150px] rounded-full pointer-events-none"></div>

        {/* Navigation */}
        <nav className="glass-panel m-4 px-6 py-4 flex justify-between items-center sticky top-4 z-50">
          <Link to="/" className="flex items-center gap-2 text-2xl font-black tracking-widest text-white group">
            <ShieldCheck className="text-luxury-gold transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" size={32} />
            <span>GOV<span className="text-luxury-gold neon-text-gold">CERT</span></span>
          </Link>
          <div className="flex gap-6 items-center font-medium uppercase tracking-wider text-sm">
            <Link to="/verify" className="flex items-center gap-2 text-gray-300 hover:text-luxury-gold transition-colors relative group">
              <CheckCircle size={18} /> 
              <span>Verify</span>
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-luxury-gold transition-all duration-300 group-hover:w-full"></span>
            </Link>
            <Link to="/admin" className="flex items-center gap-2 text-gray-300 hover:text-luxury-gold transition-colors relative group">
              <LayoutDashboard size={18} /> 
              <span>Admin</span>
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-luxury-gold transition-all duration-300 group-hover:w-full"></span>
            </Link>
            <Link to="/upload" className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-luxury-gold to-luxury-royalgold text-luxury-black font-black hover:shadow-[0_0_25px_rgba(255,215,0,0.6)] transform hover:-translate-y-0.5 transition-all">
              <UploadCloud size={18} /> Issue Document
            </Link>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-4 w-full max-w-7xl mx-auto z-10">
          <AnimatedRoutes />
        </main>

        {/* Footer */}
        <footer className="py-8 text-center border-t border-luxury-gold/10 mt-auto z-10 bg-luxury-black/80 backdrop-blur-sm">
          <p className="text-luxury-gold/50 text-xs font-mono tracking-widest uppercase">
            GOVERNMENT SECURE NETWORK <span className="text-luxury-gold animate-pulse inline-block ml-2">●</span><br/>
            © 2026 Decentralized Identity Framework. Immutable Ledger.
          </p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
