import React, { useState, useEffect } from 'react';
import {
  Power,
  Lock,
  Unlock,
  Save,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {
  getRegistrationSettings,
  updateRegistrationSettings,
  getAdminEvents,
} from '../../services/adminService';
import { useRegistrationStatus } from '../../contexts/RegistrationStatusContext';
import { notify } from '../../utils/toast';

const PRESET_MESSAGES = [
  'Registrations are temporarily closed. Please check back later.',
  'Registrations are currently paused for maintenance. We will reopen shortly!',
  'Registrations for Srijan 2026 are now closed. Thank you for the overwhelming response!',
];

export default function RegistrationControlPage() {
  const {
    registrationOpen: contextOpen,
    closureMessage: contextMsg,
    updatedAt: contextUpdatedAt,
    updatedBy: contextUpdatedBy,
    refreshRegistrationStatus,
    applyLocalSettingsUpdate,
  } = useRegistrationStatus();

  const [registrationOpen, setRegistrationOpen] = useState(contextOpen);
  const [closureMessage, setClosureMessage] = useState(contextMsg);
  const [updatedAt, setUpdatedAt] = useState(contextUpdatedAt);
  const [updatedBy, setUpdatedBy] = useState(contextUpdatedBy);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [closedEvents, setClosedEvents] = useState([]);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const [res, eventsRes] = await Promise.all([
        getRegistrationSettings(),
        getAdminEvents({ force: true }).catch(() => ({ data: [] })),
      ]);
      if (res?.success && res?.data) {
        setRegistrationOpen(res.data.registrationOpen !== false);
        setClosureMessage(res.data.closureMessage || PRESET_MESSAGES[0]);
        setUpdatedAt(res.data.updatedAt || null);
        setUpdatedBy(res.data.updatedBy || null);
        applyLocalSettingsUpdate(res.data);
      }
      if (Array.isArray(eventsRes?.data)) {
        setClosedEvents(eventsRes.data.filter((ev) => ev.registrationOpen === false));
      }
    } catch (err) {
      notify.error('Load Failed', err.message || 'Could not load registration control settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleToggleRegistration = async (nextOpen) => {
    setSaving(true);
    try {
      const res = await updateRegistrationSettings({
        registrationOpen: nextOpen,
        closureMessage,
      });
      if (res?.success && res?.data) {
        setRegistrationOpen(res.data.registrationOpen);
        setClosureMessage(res.data.closureMessage);
        setUpdatedAt(res.data.updatedAt);
        setUpdatedBy(res.data.updatedBy);
        applyLocalSettingsUpdate(res.data);
        if (nextOpen) {
          setClosedEvents([]);
        }
        notify.success(
          nextOpen ? 'Registrations Opened' : 'Registrations Closed',
          nextOpen
            ? 'All registration buttons, routes, and API endpoints are now active.'
            : 'Public registrations are now disabled across the website.'
        );
      }
    } catch (err) {
      notify.error('Update Failed', err.message || 'Failed to update registration status.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMessage = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateRegistrationSettings({
        closureMessage,
      });
      if (res?.success && res?.data) {
        setClosureMessage(res.data.closureMessage);
        setUpdatedAt(res.data.updatedAt);
        setUpdatedBy(res.data.updatedBy);
        applyLocalSettingsUpdate(res.data);
        if (nextOpen) {
          setClosedEvents([]);
        }
        notify.success(
          'Closure Message Saved',
          'Updated message will be shown whenever registrations are closed.'
        );
      }
    } catch (err) {
      notify.error('Save Failed', err.message || 'Could not save closure message.');
    } finally {
      setSaving(false);
    }
  };

  const formattedUpdatedAt = updatedAt
    ? new Date(updatedAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Not updated yet';

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-white/[0.07]">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Power className="w-5 h-5 text-amber-400" />
            <span>Registration Control</span>
            <span
              className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${
                registrationOpen
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              }`}
            >
              {registrationOpen ? 'LIVE · OPEN' : 'LOCKED · CLOSED'}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Instantly open or close registrations across the website and API without redeployment.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loadSettings();
            refreshRegistrationStatus();
          }}
          disabled={loading || saving}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-space-900/70 border border-white/[0.08] text-xs text-slate-300 hover:text-amber-300 hover:border-amber-500/30 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin text-amber-400' : ''} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Current Status Card + Open / Close Controls */}
      <div
        className={`rounded-2xl border p-6 backdrop-blur-sm transition-all ${
          registrationOpen
            ? 'bg-emerald-950/20 border-emerald-500/30'
            : 'bg-rose-950/25 border-rose-500/35'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              {registrationOpen ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
              )}
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Registrations are currently{' '}
                <span className={registrationOpen ? 'text-emerald-400' : 'text-rose-400'}>
                  {registrationOpen ? 'OPEN' : 'CLOSED'}
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {registrationOpen
                ? 'Participants can register for all active events on the website and through the registration API.'
                : 'All registration buttons are disabled, direct /register URLs show the closure notice, and API registration submissions are blocked.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Last updated: {formattedUpdatedAt}
              </span>
              {updatedBy && (
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                  By: {updatedBy}
                </span>
              )}
            </div>
          </div>

          {/* Open / Close Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleToggleRegistration(true)}
              className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider border transition-all ${
                registrationOpen && closedEvents.length === 0
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/30'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/25'
              } disabled:opacity-60`}
            >
              <Unlock className="w-4 h-4" />
              <span>{closedEvents.length > 0 ? 'Open All Events' : 'Open Registration'}</span>
            </button>

            <button
              type="button"
              disabled={saving || !registrationOpen}
              onClick={() => handleToggleRegistration(false)}
              className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider border transition-all ${
                !registrationOpen
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 cursor-default'
                  : 'bg-rose-500 hover:bg-rose-400 text-white border-rose-400 shadow-lg shadow-rose-500/25'
              } disabled:opacity-60`}
            >
              <Lock className="w-4 h-4" />
              <span>Close Registration</span>
            </button>
          </div>
        </div>
      </div>

      {/* Warning if any individual event is closed in Event Management */}
      {closedEvents.length > 0 && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Individual event(s) currently marked closed:{' '}
              <strong className="text-amber-300">
                {closedEvents.map((e) => e.name).join(', ')}
              </strong>
              . Click <strong>Open All Events</strong> to enable registration for them.
            </span>
          </div>
        </div>
      )}

      {/* Customizable Closure Message + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveMessage}
          className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-slate-900/50 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <h3 className="font-display text-base font-bold text-white">
              Temporary Closure Message
            </h3>
          </div>

          <p className="text-xs text-slate-400">
            This message is displayed on the registration page, event cards, and returned by the API whenever registration is closed.
          </p>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Message Text
            </label>
            <textarea
              rows={4}
              value={closureMessage}
              onChange={(e) => setClosureMessage(e.target.value)}
              maxLength={300}
              placeholder="Enter message to display when registrations are closed..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-space-950/80 border border-white/[0.1] text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/60"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>Visible immediately across the site when closed</span>
              <span>{closureMessage.length}/300</span>
            </div>
          </div>

          {/* Preset Quick Options */}
          <div className="space-y-2">
            <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Quick Presets
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_MESSAGES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setClosureMessage(preset)}
                  className="text-left text-[11px] px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 transition-colors"
                >
                  Preset {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Message'}</span>
            </button>
          </div>
        </form>

        {/* Live Preview + Data Safety Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 p-6 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold border-b border-white/[0.06] pb-3">
              Visitor Preview (When Closed)
            </div>

            <div className="rounded-xl bg-[#06101c] border border-rose-500/35 p-5 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-400 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="font-display font-bold text-white text-base">
                Registrations Temporarily Closed
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {closureMessage || PRESET_MESSAGES[0]}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-950/15 p-5 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold uppercase">
              <ShieldCheck className="w-4 h-4" />
              <span>Data Protection Guarantee</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Closing or reopening registration only controls new entries. Existing registered participants, teams, and attendance records remain completely safe and untouched.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
