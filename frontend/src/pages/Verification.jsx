import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Upload, Loader2, Database, Search, Fingerprint, Activity, Image as ImageIcon, Camera, ImagePlus, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set up pdf worker for react-pdf v10 with Vite
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const scanSteps = [
  { text: 'EXTRACTING SECURE HASH...', icon: Fingerprint },
  { text: 'QUERYING IMMUTABLE LEDGER...', icon: Database },
  { text: 'VERIFYING CRYPTOGRAPHIC PROOF...', icon: Activity },
  { text: 'VALIDATING DECENTRALIZED IDENTITY...', icon: Search },
];

const Verification = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [file, setFile] = useState(null);
  const [qrImage, setQrImage] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState(null);
  const [method, setMethod] = useState('pdf'); // 'pdf', 'qr-cam', 'qr-image'
  const [numPages, setNumPages] = useState(null);

  async function verifyById(id) {
    setIsVerifying(true);
    setResult(null);
    try {
      for (let i = 0; i < scanSteps.length; i++) {
        setScanStep(i);
        await new Promise(resolve => setTimeout(resolve, 600));
      }
      const response = await axios.get(`http://localhost:5000/verify-id/${id}`);
      setResult(response.data);
    } catch (err) {
      setResult(err.response?.data || { status: 'ERROR', message: 'Verification node unreachable.' });
    } finally {
      setIsVerifying(false);
    }
  }

  function onScanSuccess(decodedText) {
    try {
      const url = new URL(decodedText);
      const id = url.searchParams.get('id');
      verifyById(id || decodedText);
    } catch {
      verifyById(decodedText);
    }
  }

  useEffect(() => {
    const idFromUrl = searchParams.get('id');
    if (idFromUrl) {
      verifyById(idFromUrl);
    }
  }, []);

  useEffect(() => {
    let scanner = null;
    if (method === 'qr-cam' && !isVerifying && !result) {
      scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );
      scanner.render(onScanSuccess, () => {});
    }
    return () => {
      if (scanner) scanner.clear().catch(e => console.error(e));
    };
  }, [method, isVerifying, result]);

  const handleQRImageUpload = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setQrImage(selectedFile);
    setIsVerifying(true);
    setResult(null);
    
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      for (let i = 0; i < scanSteps.length; i++) {
        setScanStep(i);
        await new Promise(resolve => setTimeout(resolve, 600));
      }
      const response = await axios.post('http://localhost:5000/upload-qr', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
    } catch (err) {
      setResult(err.response?.data || { status: 'TAMPERED', message: 'Could not decode QR Code image. File may be corrupted or fake.', hash: 'UNKNOWN' });
    } finally {
      setIsVerifying(false);
    }
  };



  const handleVerifyPDF = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setIsVerifying(true);
    setResult(null);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      for (let i = 0; i < scanSteps.length; i++) {
        setScanStep(i);
        await new Promise(resolve => setTimeout(resolve, 800));
      }
      const response = await axios.post('http://localhost:5000/verify-certificate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
    } catch (err) {
      setResult(err.response?.data || { status: 'ERROR', message: 'Verification node unreachable.' });
    } finally {
      setIsVerifying(false);
    }
  };

  const resetScanner = () => {
    setResult(null);
    setFile(null);
    setQrImage(null);
    setIsVerifying(false);
    searchParams.delete('id');
    setSearchParams(searchParams);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-5xl mx-auto space-y-8 py-8 relative">
      <div className="text-center space-y-4 mb-10">
        <h2 className="text-5xl font-black uppercase tracking-widest text-white">Identity <span className="text-luxury-gold">Verification</span></h2>
        <p className="text-luxury-gold/50 font-mono tracking-widest text-sm uppercase">Secure Blockchain Record Protocol</p>
      </div>

      <AnimatePresence mode="wait">
        {!isVerifying && !result && (
          <motion.div key="methods" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
            
            <div className="flex justify-center mb-8 gap-4 flex-wrap">
              <button onClick={() => setMethod('pdf')} className={`px-6 py-3 rounded-xl font-bold tracking-widest text-xs uppercase transition-all ${method === 'pdf' ? 'bg-luxury-gold text-black shadow-[0_0_20px_rgba(255,215,0,0.4)]' : 'border border-white/20 text-gray-400 hover:text-luxury-gold hover:border-luxury-gold'}`}>
                <FileText className="inline mr-2" size={16}/> Document Hash Check
              </button>
              <button onClick={() => setMethod('qr-cam')} className={`px-6 py-3 rounded-xl font-bold tracking-widest text-xs uppercase transition-all ${method === 'qr-cam' ? 'bg-luxury-gold text-black shadow-[0_0_20px_rgba(255,215,0,0.4)]' : 'border border-white/20 text-gray-400 hover:text-luxury-gold hover:border-luxury-gold'}`}>
                <Camera className="inline mr-2" size={16}/> Live Camera Scan
              </button>
              <button onClick={() => setMethod('qr-image')} className={`px-6 py-3 rounded-xl font-bold tracking-widest text-xs uppercase transition-all ${method === 'qr-image' ? 'bg-luxury-gold text-black shadow-[0_0_20px_rgba(255,215,0,0.4)]' : 'border border-white/20 text-gray-400 hover:text-luxury-gold hover:border-luxury-gold'}`}>
                <ImagePlus className="inline mr-2" size={16}/> Upload QR Image
              </button>
            </div>

            {method === 'pdf' && (
              <div className="glass-panel p-16 text-center border-2 border-dashed border-luxury-gold/30 hover:border-luxury-gold transition-all duration-500 relative group">
                <input type="file" accept=".pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handleVerifyPDF} />
                <div className="space-y-6 group-hover:scale-105 transition-transform duration-500">
                  <Upload size={56} className="mx-auto text-luxury-gold drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]" />
                  <h3 className="text-3xl font-black tracking-widest text-white mb-2 uppercase">Validate PDF</h3>
                  <p className="text-gray-500 font-mono">Upload original document to verify immutable hash</p>
                </div>
              </div>
            )}

            {method === 'qr-cam' && (
              <div className="glass-panel p-8 text-center border-2 border-luxury-gold/30 shadow-[0_0_30px_rgba(255,215,0,0.1)]">
                <Camera size={48} className="mx-auto text-luxury-gold drop-shadow-[0_0_10px_rgba(255,215,0,0.8)] mb-6" />
                <div className="bg-black p-2 rounded-xl border border-luxury-gold/20 max-w-sm mx-auto overflow-hidden">
                  <div id="qr-reader" className="w-full text-white"></div>
                </div>
              </div>
            )}

            {method === 'qr-image' && (
              <div className="glass-panel p-16 text-center border-2 border-dashed border-luxury-gold/30 hover:border-luxury-gold transition-all duration-500 relative group">
                <div id="qr-image-reader" style={{display: 'none'}}></div>
                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handleQRImageUpload} />
                <div className="space-y-6 group-hover:scale-105 transition-transform duration-500">
                  <ImagePlus size={56} className="mx-auto text-luxury-gold drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]" />
                  <h3 className="text-3xl font-black tracking-widest text-white mb-2 uppercase">Upload QR Code</h3>
                  <p className="text-gray-500 font-mono">Drag and drop PNG/JPG QR image to authenticate</p>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {isVerifying && (
          <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-panel p-16 text-center relative overflow-hidden mt-8">
            <div className="absolute inset-0 bg-luxury-gold/5 animate-pulse"></div>
            <div className="scan-line animate-scan"></div>
            <div className="space-y-12 relative z-10">
               <div className="w-40 h-40 mx-auto relative flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-luxury-gold/30 animate-ping" style={{ animationDuration: '2s' }}></div>
                  <div className="absolute inset-4 rounded-full border border-luxury-royalgold/30 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }}></div>
                  {React.createElement(scanSteps[scanStep].icon, { size: 64, className: "text-luxury-gold drop-shadow-[0_0_15px_rgba(255,215,0,0.8)] animate-pulse" })}
               </div>
               <div className="space-y-4">
                  <h3 className="text-xl font-black tracking-widest font-mono text-luxury-gold transition-colors duration-500">
                    {scanSteps[scanStep].text}
                  </h3>
                  <div className="w-64 h-1 bg-black rounded-full mx-auto overflow-hidden">
                    <motion.div className="h-full bg-luxury-gold" initial={{ width: '0%' }} animate={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }} transition={{ duration: 0.5 }}></motion.div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {result && (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-8">
            {result.status === 'VALID' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                
                {/* HOLOGRAPHIC IDENTITY CARD */}
                <div className="relative group w-full">
                  <div className="absolute -inset-1 bg-gradient-to-r from-luxury-gold to-luxury-royalgold rounded-2xl blur opacity-30"></div>
                  <div className="relative glass-panel bg-luxury-black border border-luxury-gold p-8 flex flex-col space-y-6 shadow-[0_0_50px_rgba(255,215,0,0.15)]">
                    
                    <div className="flex justify-between items-start">
                      <ShieldCheck className="text-luxury-gold" size={40} />
                      <div className="px-4 py-1 bg-luxury-gold/10 border border-luxury-gold rounded-full">
                        <span className="text-luxury-gold font-bold text-xs tracking-widest uppercase animate-pulse">AUTHENTICATED RECORD</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 pb-6 border-b border-luxury-gold/20">
                      <div className="w-28 h-28 rounded-full border-4 border-luxury-gold/50 p-1 relative shadow-[0_0_30px_rgba(255,215,0,0.3)] shrink-0 bg-black">
                        {result.details?.photo_url ? (
                          <img src={`http://localhost:5000${result.details.photo_url}`} alt="Student" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <div className="w-full h-full rounded-full bg-black/50 flex items-center justify-center"><ImageIcon size={32} className="text-luxury-gold/50" /></div>
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs text-luxury-gold uppercase tracking-widest font-bold mb-1">Identity Confirmed</h4>
                        <h2 className="text-3xl font-black text-white uppercase">{result.details?.student_name}</h2>
                        <p className="text-gray-400 font-mono mt-1 text-sm uppercase">{result.details?.student_id}</p>
                      </div>
                    </div>

                    <div className="space-y-4 font-mono text-xs">
                      <div>
                        <span className="text-gray-500 block mb-1">ACADEMIC PROGRAM</span>
                        <span className="text-white text-sm font-sans font-bold">{result.details?.course}</span>
                      </div>
                      <div className="bg-black/50 p-4 rounded border border-luxury-gold/20">
                        <span className="text-luxury-gold block mb-1 flex items-center gap-2"><Database size={12}/> BLOCKCHAIN HASH</span>
                        <span className="text-gray-300 break-all">{result.hash}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECURE DOCUMENT PREVIEW */}
                <div className="glass-panel p-6 border-luxury-gold/20 flex flex-col h-full bg-black/80">
                  <h3 className="text-lg font-black uppercase tracking-widest text-luxury-gold mb-4 border-b border-luxury-gold/20 pb-4">Secure Document Viewer</h3>
                  
                  {result.details?.pdf_url ? (
                    <div 
                      className="flex-1 bg-luxury-charcoal rounded-xl border border-white/5 overflow-hidden flex items-center justify-center relative min-h-[400px]"
                      onContextMenu={(e) => e.preventDefault()} // Disable right-click
                    >
                      <Document file={`http://localhost:5000${result.details.pdf_url}`} onLoadSuccess={({numPages}) => setNumPages(numPages)}>
                        <Page pageNumber={1} width={400} renderTextLayer={false} renderAnnotationLayer={false} />
                      </Document>
                      
                      {/* Watermark Overlay to prevent screenshots being passed off as originals */}
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center rotate-[-45deg] opacity-20">
                        <span className="text-5xl font-black text-white whitespace-nowrap drop-shadow-md tracking-widest uppercase">
                          VERIFIED BLOCKCHAIN
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 bg-luxury-charcoal rounded-xl border border-white/5 flex flex-col items-center justify-center text-gray-500 p-8 text-center">
                      <FileText size={48} className="mb-4 opacity-50"/>
                      <p>No preview available for this document.</p>
                    </div>
                  )}

                  <div className="mt-4 flex justify-between items-center text-xs font-mono text-gray-500">
                    <span>STATUS: VIEW-ONLY PROTECTION</span>
                    <button onClick={resetScanner} className="text-luxury-gold hover:text-white transition-colors font-bold tracking-widest uppercase">
                      [ EXIT VIEWER ]
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              // HACKER DETECTED ALERT
              <div className="relative group w-full max-w-xl mx-auto">
                <div className="absolute -inset-1 bg-cyber-red rounded-2xl blur opacity-50 animate-pulse"></div>
                <div className="relative bg-[#0a0000] border-2 border-cyber-red p-12 text-center overflow-hidden rounded-2xl">
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #ff003c, #ff003c 10px, transparent 10px, transparent 20px)' }}></div>
                  <ShieldAlert size={80} className="mx-auto text-cyber-red drop-shadow-[0_0_20px_rgba(255,0,60,1)] mb-6 animate-bounce" />
                  <h2 className="text-4xl font-black text-cyber-red tracking-widest mb-4 uppercase text-shadow">SECURITY ALERT</h2>
                  <div className="bg-cyber-red/20 border border-cyber-red p-4 rounded mb-6 text-white font-bold text-lg">{result.message}</div>
                  <button onClick={resetScanner} className="px-8 py-3 bg-cyber-red text-white font-black tracking-widest uppercase hover:bg-white hover:text-cyber-red transition-colors border border-cyber-red">ABORT & RETRY</button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Verification;
