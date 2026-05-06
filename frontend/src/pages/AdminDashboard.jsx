import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Users, FileCheck, ShieldAlert, Cpu, Search, Download, Database } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const chartData = [
  { name: 'Mon', uploads: 4, verified: 12 },
  { name: 'Tue', uploads: 7, verified: 18 },
  { name: 'Wed', uploads: 5, verified: 15 },
  { name: 'Thu', uploads: 12, verified: 25 },
  { name: 'Fri', uploads: 8, verified: 30 },
  { name: 'Sat', uploads: 3, verified: 10 },
  { name: 'Sun', uploads: 15, verified: 40 },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    total_certificates: 0,
    verified_certificates: 0,
    fraud_attempts: 0,
    recent_uploads: []
  });

  const [searchId, setSearchId] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    axios.get('http://localhost:5000/stats')
      .then(res => setStats(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchId) return;
    try {
      setSearchError('');
      const res = await axios.get(`http://localhost:5000/admin/search/${searchId}`);
      setSearchResult(res.data);
    } catch (err) {
      setSearchResult(null);
      setSearchError('Student ID not found in the ledger.');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="space-y-8 pb-12"
    >
      <div className="flex items-center justify-between border-b border-luxury-gold/20 pb-6">
        <div>
          <h2 className="text-4xl font-black tracking-tight uppercase text-white">Gov<span className="text-luxury-gold">Analytics</span></h2>
          <p className="text-gray-400 font-mono mt-2 flex items-center gap-2 text-xs"><Cpu size={14} className="text-luxury-gold"/> NETWORK: MAINNET (GANACHE) / SECURE MODE</p>
        </div>
      </div>
      
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Secured", value: stats.total_certificates, icon: FileCheck },
          { label: "Verified Today", value: stats.verified_certificates, icon: Users },
          { label: "Blockchain TXs", value: stats.total_certificates, icon: Activity },
          { label: "Fraud Prevented", value: stats.fraud_attempts, icon: ShieldAlert },
        ].map((stat, idx) => (
          <div key={idx} className={`glass-panel p-6 flex flex-col justify-between border-t-2 border-luxury-gold hover:-translate-y-1 transition-transform group`}>
            <div className="flex justify-between items-start mb-4">
              <p className="text-gray-400 font-medium font-mono text-sm uppercase">{stat.label}</p>
              <stat.icon size={24} className={`text-luxury-gold opacity-80 group-hover:drop-shadow-[0_0_10px_rgba(255,215,0,0.8)] transition-all`} />
            </div>
            <h3 className={`text-4xl font-black text-white group-hover:text-luxury-gold transition-colors`}>{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Chart Section */}
        <div className="lg:col-span-2 glass-panel p-6">
           <h3 className="text-xl font-bold mb-6 font-mono tracking-wide text-luxury-gold uppercase">Network Activity</h3>
           <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUploads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFD700" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FFD700" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#4b5563" />
                <YAxis stroke="#4b5563" />
                <Tooltip contentStyle={{ backgroundColor: '#111111', borderColor: '#FFD700', borderRadius: '8px' }} itemStyle={{ color: '#FFD700' }} />
                <Area type="monotone" dataKey="uploads" stroke="#FFD700" fillOpacity={1} fill="url(#colorUploads)" />
              </AreaChart>
            </ResponsiveContainer>
           </div>
        </div>

        {/* Admin Management / Search */}
        <div className="glass-panel p-6 flex flex-col">
          <h3 className="text-xl font-bold mb-6 font-mono tracking-wide flex justify-between items-center text-luxury-gold uppercase">
            Data Management
          </h3>
          
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search Student ID..." 
                className="w-full bg-black/50 border border-luxury-gold/30 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold text-sm transition-all"
                value={searchId}
                onChange={e => setSearchId(e.target.value)}
              />
              <Search size={16} className="absolute left-4 top-3.5 text-gray-500" />
            </div>
          </form>

          {searchError && <p className="text-cyber-red text-sm font-mono bg-cyber-red/10 p-2 rounded border border-cyber-red mb-4">{searchError}</p>}

          {searchResult && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 bg-black/40 rounded-xl border border-luxury-gold/20 p-4 space-y-4">
              <div className="flex items-center gap-4 border-b border-luxury-gold/10 pb-4">
                <img src={`http://localhost:5000${searchResult.photo_url}`} alt="Student" className="w-12 h-12 rounded-full border border-luxury-gold object-cover" />
                <div>
                  <h4 className="font-bold text-sm text-white uppercase">{searchResult.student_name}</h4>
                  <p className="text-xs text-luxury-gold font-mono">{searchResult.student_id}</p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs font-mono">
                <div>
                  <span className="text-gray-500 block mb-1">CERTIFICATE ID:</span>
                  <span className="text-gray-300">{searchResult.certificate_id}</span>
                </div>
                <div>
                  <span className="text-gray-500 block mb-1">TX HASH:</span>
                  <span className="text-luxury-royalgold truncate block">{searchResult.blockchain_tx}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <a 
                  href={`http://localhost:5000/admin/download/certificate/${searchResult.student_id}`}
                  className="w-full py-2 bg-luxury-gold/5 border border-luxury-gold/50 text-luxury-gold rounded-lg flex items-center justify-center gap-1 hover:bg-luxury-gold hover:text-black transition-all text-[10px] font-bold uppercase tracking-widest"
                >
                  <Download size={12} /> PDF
                </a>
                <a 
                  href={`http://localhost:5000/admin/download/photo/${searchResult.student_id}`}
                  className="w-full py-2 bg-luxury-gold/5 border border-luxury-gold/50 text-luxury-gold rounded-lg flex items-center justify-center gap-1 hover:bg-luxury-gold hover:text-black transition-all text-[10px] font-bold uppercase tracking-widest"
                >
                  <Download size={12} /> Photo
                </a>
                <a 
                  href={`http://localhost:5000/admin/download/qr/${searchResult.student_id}`}
                  className="w-full py-2 bg-luxury-gold/5 border border-luxury-gold/50 text-luxury-gold rounded-lg flex items-center justify-center gap-1 hover:bg-luxury-gold hover:text-black transition-all text-[10px] font-bold uppercase tracking-widest col-span-2"
                >
                  <Download size={12} /> QR Code
                </a>
              </div>

              <a 
                href={`http://localhost:5000/admin/download/package/${searchResult.student_id}`}
                className="w-full mt-2 py-2 bg-luxury-gold border border-luxury-gold text-black rounded-lg flex items-center justify-center gap-2 hover:bg-luxury-royalgold transition-all text-xs font-black uppercase tracking-widest"
              >
                <Download size={14} /> Download Full ZIP
              </a>
            </motion.div>
          )}

          {!searchResult && !searchError && (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2 opacity-50">
              <Database size={32} className="text-luxury-gold" />
              <p className="text-xs font-mono">Enter Student ID to pull secure records from vault.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
