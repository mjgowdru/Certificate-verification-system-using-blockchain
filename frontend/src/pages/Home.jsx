import React from 'react';
import { Shield, Fingerprint, Database, ChevronRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0, transition: { duration: 0.6, staggerChildren: 0.1 } },
  out: { opacity: 0, y: -20, transition: { duration: 0.4 } }
};

const itemVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 }
};

const Home = () => {
  return (
    <motion.div 
      initial="initial" animate="in" exit="out" variants={pageVariants}
      className="flex flex-col items-center justify-center min-h-[85vh] text-center space-y-16 relative"
    >
      {/* Background visual element */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-luxury-gold/10 rounded-full animate-pulse" style={{ animationDuration: '4s' }}></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-luxury-royalgold/20 rounded-full animate-pulse" style={{ animationDuration: '3s', animationDelay: '1s' }}></div>

      <motion.div variants={itemVariants} className="space-y-6 z-10 relative">
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-xs font-black uppercase tracking-widest mb-4 shadow-[0_0_15px_rgba(255,215,0,0.2)]">
          <span className="w-2 h-2 rounded-full bg-luxury-gold animate-pulse"></span>
          GOVERNMENT GRADE SECURITY ACTIVE
        </div>
        <h1 className="text-6xl md:text-7xl font-black tracking-tighter leading-tight uppercase">
          Decentralized <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-luxury-gold via-white to-luxury-royalgold neon-text-gold">
            Identity & Trust
          </span>
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto font-medium">
          Securing academic credentials and government documents with the immutable power of the Ethereum Blockchain. 
          Instant verification. <span className="text-luxury-gold">Zero forgery.</span>
        </p>
      </motion.div>

      <motion.div variants={itemVariants} className="flex gap-6 z-10">
        <Link to="/verify" className="group relative px-8 py-4 bg-luxury-charcoal border border-luxury-gold text-luxury-gold font-black uppercase tracking-widest rounded-xl overflow-hidden transition-all shadow-[0_0_20px_rgba(255,215,0,0.2)] hover:shadow-[0_0_30px_rgba(255,215,0,0.4)] transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-luxury-gold/10 w-0 group-hover:w-full transition-all duration-300 ease-out"></div>
          <span className="relative flex items-center gap-2">Verify Identity <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></span>
        </Link>
        
        <Link to="/upload" className="group relative px-8 py-4 bg-gradient-to-r from-luxury-gold to-luxury-royalgold text-luxury-black font-black uppercase tracking-widest rounded-xl overflow-hidden transition-all shadow-[0_0_20px_rgba(255,215,0,0.4)] hover:shadow-[0_0_40px_rgba(255,215,0,0.6)] transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
          <span className="relative flex items-center gap-2"><Lock size={18} /> Issue Document</span>
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 w-full max-w-6xl z-10">
        {[
          { icon: Fingerprint, title: "SHA-256 Fingerprint", desc: "Every document is uniquely hashed, making even a single-character alteration detectable instantly." },
          { icon: Database, title: "Decentralized Ledger", desc: "Hashes are deployed to the Ethereum blockchain, ensuring permanent, tamper-proof global records." },
          { icon: Shield, title: "Protected Viewing", desc: "View verified documents in a secure, read-only mode preventing unauthorized downloads and forgery." }
        ].map((feat, idx) => (
          <div key={idx} className={`glass-panel p-8 flex flex-col items-center text-center space-y-4 hover:border-luxury-gold group relative overflow-hidden transition-all duration-500`}>
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-luxury-gold/10 to-transparent rounded-bl-full pointer-events-none transition-opacity opacity-0 group-hover:opacity-100`}></div>
            <feat.icon size={56} className={`text-luxury-gold group-hover:scale-110 group-hover:drop-shadow-[0_0_15px_rgba(255,215,0,0.8)] transition-all duration-500`} />
            <h3 className="text-lg font-black uppercase tracking-widest text-white">{feat.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default Home;
