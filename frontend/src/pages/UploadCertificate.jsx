import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle2, Loader2, Image as ImageIcon, FileText, Fingerprint, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UploadCertificate = () => {
  const [file, setFile] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [course, setCourse] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => { if (e.target.files && e.target.files[0]) setFile(e.target.files[0]); };
  
  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedPhoto = e.target.files[0];
      setPhoto(selectedPhoto);
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(selectedPhoto);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !studentName || !course || !studentId) {
      setError("Please fill all required fields and select a PDF file.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadStep(1); 
    
    const formData = new FormData();
    formData.append('file', file);
    if(photo) formData.append('student_photo', photo);
    formData.append('student_name', studentName);
    formData.append('student_id', studentId);
    formData.append('course', course);

    try {
      setTimeout(() => setUploadStep(2), 1500); 
      
      const response = await axios.post('http://localhost:5000/upload-certificate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const responseData = response.data;
      setResult(responseData);
      setUploadStep(3);

      // Auto-download QR Code
      try {
        const qrUrl = `http://localhost:5000${responseData.qr_code_url}`;
        const responseImage = await fetch(qrUrl);
        const blob = await responseImage.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `QR_${studentId}.png`);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      } catch (downloadErr) {
        console.error("Failed to auto-download QR:", downloadErr);
      }
    } catch (err) {
      setError(err.response?.data?.error || "An error occurred during upload.");
      setIsUploading(false);
      setUploadStep(0);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="text-center space-y-2 mb-12">
        <h2 className="text-4xl font-black uppercase tracking-widest text-white">Mint <span className="text-luxury-gold">Document</span></h2>
        <p className="text-luxury-gold/50 font-mono text-sm uppercase tracking-widest">Deploy secure identity to ledger</p>
      </div>

      <AnimatePresence mode="wait">
        {!isUploading && !result && (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }} onSubmit={handleSubmit} className="glass-panel p-8 md:p-12 border-t-4 border-luxury-gold relative overflow-hidden">
            {error && <div className="p-4 mb-6 bg-cyber-red/10 border border-cyber-red rounded-lg text-red-200 font-mono text-sm">{error}</div>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Left Column: Details */}
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-luxury-gold uppercase tracking-widest mb-2">Student Identity</label>
                  <input type="text" required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition-all font-medium" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Full Legal Name" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-luxury-gold uppercase tracking-widest mb-2">Student ID</label>
                  <input type="text" required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition-all font-medium font-mono uppercase" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="e.g. STU-2026-001" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-luxury-gold uppercase tracking-widest mb-2">Academic Program</label>
                  <input type="text" required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition-all font-medium" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="Degree / Course Title" />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-white uppercase tracking-widest mb-2 flex items-center gap-2"><ShieldCheck size={14} className="text-luxury-gold"/> Biometric Photo</label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-luxury-gold/50 flex items-center justify-center overflow-hidden bg-black/30 shrink-0">
                      {photoPreview ? <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" /> : <ImageIcon size={24} className="text-gray-500" />}
                    </div>
                    <div className="flex-1">
                      <input type="file" required accept="image/*" onChange={handlePhotoChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-luxury-gold/20 file:text-luxury-gold hover:file:bg-luxury-gold/30 cursor-pointer" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: PDF Upload */}
              <div className="flex flex-col">
                <label className="block text-xs font-bold text-luxury-gold uppercase tracking-widest mb-2">Official Document (PDF)</label>
                <div className="flex-1 border-2 border-dashed border-white/20 rounded-2xl p-8 flex flex-col items-center justify-center text-center hover:border-luxury-gold hover:bg-luxury-gold/5 transition-all cursor-pointer relative group">
                  <input type="file" accept=".pdf" required className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handleFileChange} />
                  
                  {file ? (
                    <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="space-y-4">
                      <div className="w-16 h-16 rounded-2xl bg-luxury-gold/20 flex items-center justify-center mx-auto border border-luxury-gold/50">
                        <FileText size={32} className="text-luxury-gold" />
                      </div>
                      <p className="text-luxury-gold font-bold tracking-wide break-all max-w-[200px]">{file.name}</p>
                      <p className="text-xs text-gray-500 font-mono">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </motion.div>
                  ) : (
                    <div className="space-y-4 group-hover:scale-105 transition-transform duration-500">
                      <UploadCloud size={64} className="mx-auto text-gray-600 group-hover:text-luxury-gold transition-colors" />
                      <p className="text-lg font-bold text-gray-300 uppercase tracking-wide">Drag & Drop PDF</p>
                      <p className="text-sm text-gray-500 font-mono">Secure AES-256 transmission</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button type="submit" className="w-full mt-10 py-5 bg-gradient-to-r from-luxury-gold to-luxury-royalgold text-luxury-black font-black tracking-widest text-lg rounded-xl hover:shadow-[0_0_30px_rgba(255,215,0,0.6)] transition-all transform hover:-translate-y-1">
              DEPLOY SECURE RECORD
            </button>
          </motion.form>
        )}

        {isUploading && uploadStep < 3 && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-16 text-center space-y-8 relative overflow-hidden">
            <div className="scan-line animate-scan"></div>
            <div className="w-32 h-32 mx-auto relative flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-t-luxury-gold border-r-transparent border-b-luxury-royalgold border-l-transparent animate-spin" style={{ animationDuration: '2s' }}></div>
              <div className="absolute inset-2 rounded-full border-4 border-t-transparent border-r-luxury-gold border-b-transparent border-l-luxury-royalgold animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
              <Fingerprint size={48} className="text-luxury-gold animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black uppercase tracking-widest text-luxury-gold">
                {uploadStep === 1 ? 'Generating SHA-256 Hash...' : 'Mining Ethereum Block...'}
              </h3>
              <p className="text-gray-400 font-mono text-sm">Please do not close this window</p>
            </div>
          </motion.div>
        )}

        {result && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel p-12 text-center space-y-8 border-2 border-luxury-gold shadow-[0_0_40px_rgba(255,215,0,0.15)] relative overflow-hidden">
             <div className="absolute -top-20 -right-20 w-64 h-64 bg-luxury-gold/10 blur-[50px] rounded-full pointer-events-none"></div>

            <div className="w-24 h-24 bg-luxury-gold/10 rounded-full flex items-center justify-center mx-auto border border-luxury-gold/30 relative">
              <div className="absolute inset-0 rounded-full border-2 border-luxury-gold animate-ping opacity-20"></div>
              <CheckCircle2 size={48} className="text-luxury-gold drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]" />
            </div>
            
            <div>
              <h3 className="text-3xl font-black text-white tracking-widest uppercase mb-2">Block Mined Successfully</h3>
              <p className="text-luxury-gold font-medium">Certificate is permanently secured on the decentralized ledger.</p>
              <p className="text-sm text-gray-400 font-mono mt-2">QR Code has been automatically downloaded to your device.</p>
            </div>
            
            <div className="bg-black/60 rounded-xl p-6 text-left space-y-4 font-mono text-sm border border-luxury-gold/20 mx-auto max-w-2xl relative">
              <div>
                <span className="text-gray-500 uppercase text-xs font-bold block mb-1">Document Fingerprint (SHA-256)</span>
                <span className="text-white break-all">{result.hash}</span>
              </div>
              <div>
                <span className="text-gray-500 uppercase text-xs font-bold block mb-1">Ethereum Transaction Hash</span>
                <span className="text-luxury-gold break-all">{result.transaction_hash}</span>
              </div>
            </div>

            <button 
              onClick={() => { setResult(null); setFile(null); setPhoto(null); setPhotoPreview(null); setStudentName(''); setStudentId(''); setCourse(''); setIsUploading(false); setUploadStep(0); }}
              className="text-gray-400 hover:text-luxury-gold transition-colors mt-4 inline-block font-medium tracking-widest uppercase text-sm"
            >
              Issue Another Certificate
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default UploadCertificate;
