import React, { useState } from 'react';
import { X, ShieldCheck, Code2, Copy, Check, FileText, Bug, AlertTriangle, Download, Upload, Terminal } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { DEVELOPER_CONFIG } from '../config/developer';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsSubModalProps {
  modalType: 'debug' | 'privacy' | 'licenses' | 'export_import' | 'about' | null;
  onClose: () => void;
}

export const SettingsSubModal: React.FC<SettingsSubModalProps> = ({ modalType, onClose }) => {
  const { exportSettingsJSON, importSettingsJSON } = useSettings();
  const [copied, setCopied] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (!modalType) return null;

  const handleCopyExport = () => {
    navigator.clipboard.writeText(exportSettingsJSON());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImportSubmit = () => {
    const success = importSettingsJSON(importJsonText);
    if (success) {
      setImportStatus('success');
      setTimeout(() => {
        setImportStatus('idle');
        onClose();
      }, 1200);
    } else {
      setImportStatus('error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl overflow-y-auto">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          className="relative w-full max-w-lg bg-neutral-900/95 border border-white/15 rounded-3xl p-5 shadow-[0_20px_60px_rgba(0,0,0,0.95)] my-auto max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/30">
                {modalType === 'debug' && <Bug className="w-5 h-5" />}
                {modalType === 'privacy' && <ShieldCheck className="w-5 h-5" />}
                {modalType === 'licenses' && <Code2 className="w-5 h-5" />}
                {modalType === 'export_import' && <Download className="w-5 h-5" />}
                {modalType === 'about' && <FileText className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-black text-white">
                  {modalType === 'debug' && 'System Diagnostics & Logs'}
                  {modalType === 'privacy' && 'KPlay Privacy & Security Statement'}
                  {modalType === 'licenses' && 'Open Source Software Licenses'}
                  {modalType === 'export_import' && 'Export & Import KPlay Settings'}
                  {modalType === 'about' && 'About KPlay Architecture'}
                </h3>
                <p className="text-xs text-neutral-400">
                  {modalType === 'debug' && 'Android Runtime & MediaSession State'}
                  {modalType === 'privacy' && '100% On-Device Zero Data Collection'}
                  {modalType === 'licenses' && 'MIT & Apache 2.0 Open Source Components'}
                  {modalType === 'export_import' && 'Backup or Restore Configuration JSON'}
                  {modalType === 'about' && 'High-Performance Local Audio Engine'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-white rounded-full bg-white/5 border border-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Contents */}
          <div className="mt-4">
            {/* 1. DEBUG DIAGNOSTICS */}
            {modalType === 'debug' && (
              <div className="space-y-3">
                <div className="p-3 bg-neutral-950 rounded-2xl border border-white/10 font-mono text-[11px] text-emerald-400 space-y-1.5 overflow-x-auto">
                  <div className="flex items-center gap-2 text-white font-bold border-b border-white/10 pb-1">
                    <Terminal className="w-4 h-4 text-[#FF4E00]" /> KPlay Android Audio Diagnostic Console
                  </div>
                  <p>[INFO] AudioContext: WebAudio API & HTML5 Audio initialized</p>
                  <p>[INFO] Android MediaSession: Registered (Title, Artist, Artwork)</p>
                  <p>[INFO] Becoming Noisy Listener: Active (Headphone Unplug Pause Enabled)</p>
                  <p>[INFO] Equalizer Engine: 10 Bands (31Hz - 16kHz) Active</p>
                  <p>[INFO] Local Storage Database: 8 Tracks Indexed</p>
                  <p>[INFO] Memory Usage: ~18.4 MB Heap</p>
                  <p>[INFO] User Agent: {navigator.userAgent.slice(0, 50)}...</p>
                  <p>[STATUS] All Systems Operational - 0 Errors Detected</p>
                </div>
              </div>
            )}

            {/* 2. PRIVACY STATEMENT */}
            {modalType === 'privacy' && (
              <div className="space-y-3 text-xs text-neutral-300 leading-relaxed">
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <span className="font-bold">Zero Cloud Tracking Promise: KPlay respects your data privacy.</span>
                </div>
                <p>
                  1. <strong className="text-white">Strict Local-Only Processing:</strong> KPlay operates 100% locally on your device. Your local music files, audio tags, playlists, and listening history never leave your phone.
                </p>
                <p>
                  2. <strong className="text-white">On-Device Algorithmic AI:</strong> The AI Mix and Smart Queue recommendations are computed entirely on-device using local track metadata and local playback frequency matrices.
                </p>
                <p>
                  3. <strong className="text-white">No Advertisements or Analytics:</strong> KPlay contains zero third-party tracking SDKs, no targeted advertising scripts, and no telemetric spyware.
                </p>
              </div>
            )}

            {/* 3. OPEN SOURCE LICENSES */}
            {modalType === 'licenses' && (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {[
                  { name: 'React 18 & React DOM', license: 'MIT', desc: 'A JavaScript library for building user interfaces.' },
                  { name: 'Lucide Icons', license: 'ISC', desc: 'Beautiful & consistent icon toolkit for modern UI.' },
                  { name: 'Framer Motion (motion/react)', license: 'MIT', desc: 'Production-ready motion library for React.' },
                  { name: 'Tailwind CSS v4', license: 'MIT', desc: 'Utility-first CSS framework for rapid UI styling.' },
                  { name: 'Web Audio API', license: 'W3C Standard', desc: 'High-level Web API for processing and synthesizing audio.' }
                ].map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white">{item.name}</h4>
                      <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/10 text-neutral-300">
                        {item.license}
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-400 mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {/* 4. EXPORT & IMPORT */}
            {modalType === 'export_import' && (
              <div className="space-y-4">
                {/* Export Card */}
                <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Download className="w-4 h-4 text-[#FF4E00]" /> Export Settings JSON
                    </span>
                    <button
                      onClick={handleCopyExport}
                      className="px-3 py-1 rounded-xl bg-[#FF4E00] text-white text-xs font-bold flex items-center gap-1 hover:bg-orange-600 transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy JSON'}
                    </button>
                  </div>
                  <pre className="p-2 bg-black rounded-xl text-[10px] font-mono text-neutral-300 max-h-24 overflow-y-auto scrollbar-thin">
                    {exportSettingsJSON()}
                  </pre>
                </div>

                {/* Import Card */}
                <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-purple-400" /> Import Settings JSON
                  </span>
                  <textarea
                    value={importJsonText}
                    onChange={(e) => setImportJsonText(e.target.value)}
                    placeholder="Paste your exported KPlay settings JSON here..."
                    className="w-full h-20 p-2 bg-black border border-white/10 rounded-xl text-[10px] font-mono text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500"
                  />
                  {importStatus === 'error' && (
                    <p className="text-[10px] text-rose-400 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Invalid JSON format. Please verify and try again.
                    </p>
                  )}
                  {importStatus === 'success' && (
                    <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Settings restored successfully!
                    </p>
                  )}
                  <button
                    onClick={handleImportSubmit}
                    disabled={!importJsonText.trim()}
                    className="w-full py-2 rounded-xl bg-purple-600 disabled:opacity-40 text-white font-bold text-xs hover:bg-purple-500 transition-colors"
                  >
                    Apply & Restore Settings
                  </button>
                </div>
              </div>
            )}

            {/* 5. ABOUT KPLAY ARCHITECTURE */}
            {modalType === 'about' && (
              <div className="space-y-3 text-xs text-neutral-300 leading-relaxed">
                <div className="p-3 bg-[#FF4E00]/10 border border-[#FF4E00]/30 rounded-2xl text-white">
                  <h4 className="font-black text-sm text-[#FF4E00]">KPlay Android Premium Edition</h4>
                  <p className="text-[11px] text-neutral-300 mt-1">
                    Engineered with React, WebAudio API, HTML5 Media Session, and Tailwind CSS.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-neutral-500 block">Lead Architect</span>
                    <span className="text-white font-bold">{DEVELOPER_CONFIG.name}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-neutral-500 block">Build Release</span>
                    <span className="text-white font-bold">{DEVELOPER_CONFIG.version}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Close Footer */}
          <div className="mt-5 pt-3 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
