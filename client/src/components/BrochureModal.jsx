import React, { useState } from 'react';
import { X, Clock, AlertCircle, Zap, Lock, FileText, CheckCircle2, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useRegistrationStatus } from '../contexts/RegistrationStatusContext';
import { downloadProblemStatementsPdf } from '../utils/problemStatementPdf';

export default function BrochureModal({ isOpen, onClose, event }) {
  const { registrationOpen } = useRegistrationStatus();
  const [downloading, setDownloading] = useState(false);
  if (!isOpen || !event) return null;

  const hasProblemStatements = Array.isArray(event.problemStatements) && event.problemStatements.length > 0;

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      await downloadProblemStatementsPdf(event);
      toast.success(`Downloaded ${event.name} problem statements PDF`);
    } catch (err) {
      console.error('Failed to generate problem statements PDF:', err);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (hasProblemStatements) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="relative w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl bg-[#151c26] border border-[#00e5ff]/30 shadow-2xl shadow-[#00e5ff]/10 text-[#dce3f0] overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 p-6 border-b border-[#3b494c]/30 bg-[#0d141d]/70">
            <div>
              <span className="inline-block px-3 py-1 rounded text-xs font-mono font-medium tracking-wider uppercase bg-[#151c26] text-[#ffd799] border border-[#ffd799]/30 mb-2">
                Event {event.number} // {event.name}
              </span>
              <h3 id="modal-title" className="text-xl sm:text-2xl font-display font-bold text-white flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#00e5ff] shrink-0" />
                <span>Official Problem Statements</span>
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 border border-transparent hover:border-[#3b494c]/40 transition-colors shrink-0"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Problem Statements List */}
          <div className="p-6 overflow-y-auto space-y-5">
            {event.problemStatements.map((ps, idx) => (
              <div
                key={ps.id}
                className="p-5 rounded-xl bg-[#19202a] border border-[#3b494c]/35 hover:border-[#00e5ff]/35 transition-colors space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#00363d] bg-[#00e5ff] px-2.5 py-0.5 rounded">
                    {ps.id}
                  </span>
                  <span className="font-mono text-xs text-[#ffd799] bg-[#0d141d] px-2.5 py-0.5 rounded border border-[#ffd799]/30">
                    {idx + 1}. {ps.domain}
                  </span>
                </div>

                <h4 className="text-lg font-display font-bold text-white">
                  {ps.title}
                </h4>

                <div className="space-y-2 text-sm text-[#bac9cc] leading-relaxed">
                  <p>
                    <span className="font-semibold text-[#dce3f0]">Problem: </span>
                    {ps.problem}
                  </p>
                  <p>
                    <span className="font-semibold text-[#00daf3]">Challenge: </span>
                    {ps.challenge}
                  </p>
                </div>

                {ps.expectedFeatures && ps.expectedFeatures.length > 0 && (
                  <div className="pt-1">
                    <div className="font-mono text-xs uppercase tracking-wider text-[#ffd799] mb-2">
                      Expected Features
                    </div>
                    <ul className="space-y-1.5">
                      {ps.expectedFeatures.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 text-xs sm:text-sm text-[#dce3f0]">
                          <CheckCircle2 className="w-4 h-4 text-[#00daf3] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {ps.note && (
                  <div className="p-3 rounded-lg bg-[#0d141d] border border-[#ffd799]/25 text-xs text-[#ffd799]/90 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Note:</strong> {ps.note}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer Actions */}
          <div className="p-4 sm:px-6 border-t border-[#3b494c]/30 bg-[#0d141d]/70 flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-mono uppercase font-semibold text-[#00daf3] bg-[#0d141d] hover:bg-[#19202a] border border-[#00e5ff]/40 transition-colors disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs font-mono uppercase text-[#bac9cc] hover:text-white bg-[#19202a] hover:bg-[#242a34] border border-[#3b494c]/40 transition-colors"
            >
              Close
            </button>
            {registrationOpen ? (
              <Link
                to={`/register/${event.id}`}
                onClick={onClose}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-mono uppercase font-bold text-[#00363d] bg-[#00e5ff] hover:bg-[#00daf3] shadow-[0_0_16px_rgba(0,229,255,0.4)] transition-all"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Register Now</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-mono uppercase font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 cursor-not-allowed opacity-80"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Registration Closed</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="relative w-full max-w-md p-6 sm:p-8 rounded-2xl bg-[#151c26] border border-[#00e5ff]/30 shadow-2xl shadow-[#00e5ff]/10 text-center text-[#dce3f0]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 border border-transparent hover:border-[#3b494c]/40 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon */}
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#0d141d] border border-[#00e5ff]/40 flex items-center justify-center text-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.2)]">
          <Clock className="w-8 h-8 animate-pulse" />
        </div>

        {/* Title */}
        <span className="inline-block px-3 py-1 rounded text-xs font-mono font-medium tracking-wider uppercase bg-[#0d141d] text-[#ffd799] border border-[#ffd799]/30 mb-3">
          Event {event.number} // {event.name}
        </span>
        <h3 id="modal-title" className="text-2xl font-display font-bold text-white mb-2">
          Brochure Finalizing
        </h3>

        {/* Message */}
        <p className="text-sm text-[#bac9cc] mb-6 leading-relaxed">
          The official specification rulebook and problem statements for{' '}
          <span className="text-[#00daf3] font-semibold">{event.name}</span> are currently undergoing final faculty and committee review.
        </p>

        {/* Informative box */}
        <div className="p-4 rounded-xl bg-[#0d141d] border border-[#3b494c]/30 text-xs sm:text-sm text-[#bac9cc] text-left mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#ffd799] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-white font-medium mb-1 font-mono">BROCHURE_RELEASE_STATUS</p>
            <p className="text-xs text-[#bac9cc]">
              Once approved, the PDF will be directly downloadable here and sent to all verified participant emails.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs font-mono uppercase text-[#bac9cc] hover:text-white bg-[#19202a] hover:bg-[#242a34] border border-[#3b494c]/40 transition-colors"
          >
            Dismiss
          </button>
          {registrationOpen ? (
            <Link
              to={`/register/${event.id}`}
              onClick={onClose}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-mono uppercase font-bold text-[#00363d] bg-[#00e5ff] hover:bg-[#00daf3] shadow-[0_0_16px_rgba(0,229,255,0.4)] transition-all"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Register Now</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-mono uppercase font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 cursor-not-allowed opacity-80"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Registration Closed</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
