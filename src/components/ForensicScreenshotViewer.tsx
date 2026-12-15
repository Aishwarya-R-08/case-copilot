import React, { useState } from 'react';
import { Eye, ScanLine, ShieldCheck } from 'lucide-react';

export const ForensicScreenshotViewer: React.FC<{ sha256: string }> = ({ sha256 }) => {
  const [showOcrOverlay, setShowOcrOverlay] = useState(true);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#0D7377]" />
            Exhibit EX-002 Forensic Preview (WhatsApp + UPI Receipt OCR)
          </h4>
          <p className="text-[11px] font-mono text-slate-500">SHA-256: {sha256}</p>
        </div>
        <button
          onClick={() => setShowOcrOverlay(!showOcrOverlay)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition cursor-pointer ${
            showOcrOverlay
              ? 'bg-[#0B1B36] text-white border-[#0B1B36]'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <ScanLine className="w-3.5 h-3.5" />
          {showOcrOverlay ? 'OCR Highlights: ON' : 'OCR Highlights: OFF'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Simulated WhatsApp Phishing Chat Screenshot */}
        <div className="rounded-lg border border-slate-300 overflow-hidden bg-[#ECE5DD] shadow-inner">
          <div className="bg-[#075E54] text-white px-3 py-2 flex items-center justify-between text-xs">
            <div>
              <div className="font-semibold">SBI KYC Helpdesk</div>
              <div className={`font-mono text-[10px] ${showOcrOverlay ? 'bg-amber-400/30 px-1 rounded text-amber-100 ring-1 ring-amber-300' : 'text-emerald-100'}`}>
                +91 98401 22719
              </div>
            </div>
            <span className="text-[10px] bg-black/25 px-1.5 py-0.5 rounded">WhatsApp Exhibit</span>
          </div>
          <div className="p-3 space-y-2.5 text-xs">
            <div className="bg-white rounded-lg p-2.5 shadow-xs max-w-[92%] relative">
              <p className="text-slate-800 leading-relaxed">
                Dear Customer, your SBI YONO KYC expires today 11:00 AM. Update immediately via{' '}
                <span className={showOcrOverlay ? 'bg-red-100 text-red-900 font-mono font-semibold px-1 rounded ring-1 ring-red-500' : 'text-blue-700 underline'}>
                  https://sbi-kyc-verify.in/update
                </span>{' '}
                to avoid account block.
              </p>
              <div className="text-[10px] text-slate-400 text-right mt-1">10:14 AM</div>
              {showOcrOverlay && (
                <span className="mt-1.5 inline-block text-[10px] font-mono bg-red-600 text-white px-1.5 py-0.5 rounded">
                  OCR IOC: Phishing Domain + Caller ID
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Simulated NPCI UPI Transaction Receipt Screenshot */}
        <div className="rounded-lg border border-slate-300 bg-white p-3.5 shadow-inner">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
            <span className="text-xs font-bold text-slate-800">UPI Transaction Receipt (Captured)</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              <ShieldCheck className="w-3 h-3" /> OCR 96% Conf.
            </span>
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className={`p-2 rounded border ${showOcrOverlay ? 'border-amber-400 bg-amber-50/70' : 'border-slate-200 bg-slate-50'}`}>
              <div className="flex justify-between font-semibold text-slate-900">
                <span>Paid to raju.enterprises99@okaxis</span>
                <span>₹45,000</span>
              </div>
              <div className="text-[10px] text-slate-500">UTR: 634910284401 • 10:18 AM • AXIS-91802004821</div>
            </div>
            <div className={`p-2 rounded border ${showOcrOverlay ? 'border-amber-400 bg-amber-50/70' : 'border-slate-200 bg-slate-50'}`}>
              <div className="flex justify-between font-semibold text-slate-900">
                <span>Paid to raju.enterprises99@okaxis</span>
                <span>₹50,000</span>
              </div>
              <div className="text-[10px] text-slate-500">UTR: 634910289912 • 10:21 AM • AXIS-91802004821</div>
            </div>
            <div className={`p-2 rounded border ${showOcrOverlay ? 'border-teal-400 bg-teal-50/70' : 'border-slate-200 bg-slate-50'}`}>
              <div className="flex justify-between font-semibold text-slate-900">
                <span>Paid to kaveri.pay82@okicici</span>
                <span>₹50,000</span>
              </div>
              <div className="text-[10px] text-slate-500">UTR: 634910294108 • 10:24 AM • IOB-11200948102</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
