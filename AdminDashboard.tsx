import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  BookHeart,
  CalendarHeart,
  Camera,
  ExternalLink,
  Heart,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminLogin } from './AdminLogin';
import { AnswerCard } from './AnswerCard';
import { SettingsEditor } from './SettingsEditor';
import { LoveLetterEditor } from './LoveLetterEditor';
import { PhotoPagesManager } from './PhotoPagesManager';
import { MemoriesManager } from './MemoriesManager';
import { ReasonsManager } from './ReasonsManager';

type AdminTab =
  | 'letter'
  | 'photos'
  | 'settings'
  | 'memories'
  | 'reasons'
  | 'answer';

/**
 * Mobile-friendly Admin Dashboard at `/admin`.
 * Gives full edit access to all pages: 6-page Love Letter, 2 Photo Pages,
 * Site/Hero/Proposal settings, Timeline Memories, Reasons, and Her Answer.
 */
export function AdminDashboard() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('settings');

  useEffect(() => {
    document.title = 'Admin Dashboard — Love Proposal';

    if (!isSupabaseConfigured || !supabase) {
      setCheckingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-blush-200">
        Checking admin session...
      </div>
    );
  }

  if (isSupabaseConfigured && !session) {
    return <AdminLogin />;
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Heart }[] = [
    { id: 'letter', label: '6-Page Letter', icon: BookHeart },
    { id: 'photos', label: '2 Photo Pages', icon: Camera },
    { id: 'settings', label: 'Site & Hero', icon: Settings },
    { id: 'memories', label: 'Timeline', icon: CalendarHeart },
    { id: 'reasons', label: 'Reasons', icon: Sparkles },
    { id: 'answer', label: 'Her Answer', icon: Heart },
  ];

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {!isSupabaseConfigured && (
          <div className="rounded-2xl border border-gold-300/30 bg-wine-900/80 px-5 py-3.5 text-xs leading-relaxed text-gold-200">
            <strong>Local Preview Mode:</strong> You can edit all 6 letter pages, both photo pages, and every section right now (saved in your browser). When ready to publish online, add <code className="font-mono">VITE_SUPABASE_URL</code> &amp; <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to <code className="font-mono">.env</code> and run <code className="font-mono">supabase-schema.sql</code>.
          </div>
        )}

        {/* Top bar */}
        <header className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl px-5 py-4 sm:px-7">
          <div>
            <h1 className="font-script text-3xl text-gold-200">
              Love Proposal Editor
            </h1>
            <p className="text-xs text-blush-300/75">
              {session
                ? `Signed in as ${session.user.email}`
                : 'Edit every page — Love Letter (6 pages), Photo Album (2 pages), & more'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-gold-300/35 bg-gold-300/10 px-4 text-xs font-medium text-gold-200 transition hover:bg-gold-300/20"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Preview</span>
            </a>

            {session && (
              <button
                type="button"
                onClick={() => supabase?.auth.signOut()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-rose-200/20 bg-white/5 px-4 text-xs font-medium text-blush-100 transition hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </header>

        {/* Mobile-friendly 6-tab bar */}
        <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-medium transition ${
                  active
                    ? 'border-gold-300/45 bg-gradient-to-r from-rose-600/80 to-rose-500/70 text-white shadow-glow'
                    : 'border-rose-200/15 bg-white/5 text-blush-200 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active panel */}
        {activeTab === 'letter' && <LoveLetterEditor />}
        {activeTab === 'photos' && <PhotoPagesManager />}
        {activeTab === 'settings' && <SettingsEditor />}
        {activeTab === 'memories' && <MemoriesManager />}
        {activeTab === 'reasons' && <ReasonsManager />}
        {activeTab === 'answer' && <AnswerCard />}
      </div>
    </div>
  );
}
