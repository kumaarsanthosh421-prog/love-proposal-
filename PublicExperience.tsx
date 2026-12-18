import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { parseLetterPayload, slugifyRomanticPath } from '../lib/letterPages';
import {
  getLocalMemoriesWithPhotos,
  getLocalReasons,
  getLocalSettings,
  PHOTO_PAGE_1_MARKER,
  PHOTO_PAGE_2_MARKER,
} from '../lib/localPreviewStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useStorageUrl } from '../lib/useStorageUrl';
import type { Memory, MemoryPhoto, Reason, SiteSettings } from '../types/database';
import { AmbientEffects } from './AmbientEffects';
import { PasscodeGate } from './PasscodeGate';
import { IntroEnvelope } from './IntroEnvelope';
import { MusicPlayerButton } from './MusicPlayerButton';
import { HeroSection } from './HeroSection';
import { MemoriesTimeline } from './MemoriesTimeline';
import { PhotoAlbumSection } from './PhotoAlbumSection';
import { ReasonsSection } from './ReasonsSection';
import { LoveLetterSection } from './LoveLetterSection';
import { ProposalSection } from './ProposalSection';

const CONFIGURED_PASSCODE =
  (import.meta.env.VITE_PASSCODE as string | undefined)?.trim() ?? '';

/**
 * Public experience at `/` or `/for/<romantic-slug>` (no login required for her).
 * Loads site_settings, memories (+ memory_photos), 2 photo album pages,
 * 6-page love letter, dates (DOB & met date), and reasons.
 */
export function PublicExperience() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [allMemories, setAllMemories] = useState<Memory[]>([]);
  const [reasons, setReasons] = useState<Reason[]>([]);

  const [unlocked, setUnlocked] = useState(() => !CONFIGURED_PASSCODE);
  const [opened, setOpened] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadContent() {
      if (!isSupabaseConfigured || !supabase) {
        const [localSettings, localMemories, localReasons] = await Promise.all([
          getLocalSettings(),
          getLocalMemoriesWithPhotos(),
          getLocalReasons(),
        ]);
        if (!active) return;
        setSettings(localSettings);
        setAllMemories(localMemories);
        setReasons(localReasons);
        setLoading(false);
        return;
      }

      try {
        const [settingsRes, memoriesRes, photosRes, reasonsRes] =
          await Promise.all([
            supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
            supabase
              .from('memories')
              .select('*')
              .order('sort_order', { ascending: true })
              .order('memory_date', { ascending: true }),
            supabase
              .from('memory_photos')
              .select('*')
              .order('sort_order', { ascending: true }),
            supabase
              .from('reasons')
              .select('*')
              .order('sort_order', { ascending: true }),
          ]);

        if (!active) return;

        if (settingsRes.data) {
          setSettings(settingsRes.data as SiteSettings);
        }

        const photosByMemory = new Map<string, MemoryPhoto[]>();
        for (const p of (photosRes.data as MemoryPhoto[] | null) ?? []) {
          const list = photosByMemory.get(p.memory_id) ?? [];
          list.push(p);
          photosByMemory.set(p.memory_id, list);
        }

        const mergedMemories = ((memoriesRes.data as Memory[] | null) ?? []).map(
          (m) => ({
            ...m,
            memory_photos: photosByMemory.get(m.id) ?? [],
          })
        );
        setAllMemories(mergedMemories);
        setReasons((reasonsRes.data as Reason[] | null) ?? []);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadContent();
    return () => {
      active = false;
    };
  }, []);

  const { profile } = useMemo(
    () => parseLetterPayload(settings?.letter),
    [settings?.letter]
  );

  // Update address bar smoothly to the romantic URL slug when visiting `/`
  useEffect(() => {
    const slug = slugifyRomanticPath(profile.romantic_slug ?? '');
    if (slug && window.location.pathname === '/') {
      window.history.replaceState(null, '', `/for/${slug}`);
    }
  }, [profile.romantic_slug]);

  const { photoPage1, photoPage2, timelineMemories } = useMemo(() => {
    let p1: Memory | null = null;
    let p2: Memory | null = null;
    const timeline: Memory[] = [];

    for (const m of allMemories) {
      if (m.place === PHOTO_PAGE_1_MARKER) p1 = m;
      else if (m.place === PHOTO_PAGE_2_MARKER) p2 = m;
      else timeline.push(m);
    }

    return { photoPage1: p1, photoPage2: p2, timelineMemories: timeline };
  }, [allMemories]);

  const musicUrl = useStorageUrl(settings?.music_path);

  useEffect(() => {
    if (!musicUrl) return;
    const audio = new Audio(musicUrl);
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [musicUrl]);

  const handleOpenEnvelope = () => {
    setOpened(true);

    if (audioRef.current && !isMuted) {
      audioRef.current.play().catch(() => {
        setIsMuted(true);
      });
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isMuted) {
      audio.muted = false;
      audio.play().catch(() => {});
      setIsMuted(false);
    } else {
      audio.muted = true;
      setIsMuted(true);
    }
  };

  const herName = settings?.her_name || 'Chellam';
  const yourName = settings?.your_name || '';

  useEffect(() => {
    if (opened && settings?.her_name) {
      document.title = yourName
        ? `${yourName} ❤️ ${settings.her_name}`
        : `For ${settings.her_name} ❤️`;
    } else if (settings?.her_name && settings.her_name !== 'Chellam') {
      document.title = `For ${settings.her_name} — Oru Surprise Irukku...`;
    } else {
      document.title = 'Oru Surprise Irukku...';
    }
  }, [opened, settings?.her_name, yourName]);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <AmbientEffects showCursor />

      {!isSupabaseConfigured && (
        <div className="relative z-40 border-b border-gold-300/20 bg-wine-900/90 px-4 py-2 text-center text-xs text-gold-200">
          Local Preview Mode — edit names, DOB, met date, romantic URL, 6-page letter &amp; 2 photo pages at{' '}
          <a href="/admin" className="font-semibold underline underline-offset-2">
            /admin
          </a>
        </div>
      )}

      {!unlocked && CONFIGURED_PASSCODE ? (
        <PasscodeGate
          expectedPasscode={CONFIGURED_PASSCODE}
          hint={settings?.passcode_hint ?? null}
          onUnlock={() => setUnlocked(true)}
        />
      ) : (
        <AnimatePresence mode="wait">
          {!opened ? (
            <IntroEnvelope
              key="intro"
              herName={herName}
              yourName={yourName}
              onOpen={handleOpenEnvelope}
            />
          ) : (
            <main key="experience" className="relative z-10">
              <HeroSection
                herName={herName}
                yourName={yourName}
                heroText={settings?.hero_text ?? null}
                startDate={settings?.start_date ?? null}
                herDob={profile.her_dob}
                yourDob={profile.your_dob}
              />

              <MemoriesTimeline memories={timelineMemories} loading={loading} />

              <PhotoAlbumSection
                page1={photoPage1}
                page2={photoPage2}
                loading={loading}
              />

              <ReasonsSection reasons={reasons} loading={loading} />

              <LoveLetterSection
                herName={herName}
                yourName={yourName || 'Yours'}
                letter={settings?.letter ?? null}
              />

              <ProposalSection
                herName={herName}
                yourName={yourName || 'Me'}
                question={settings?.proposal_question ?? null}
                subtext={settings?.proposal_subtext ?? null}
                yesTitle={settings?.yes_title ?? null}
                yesMessage={settings?.yes_message ?? null}
              />

              <footer className="relative z-10 border-t border-rose-200/10 px-4 py-8 text-center text-xs text-blush-300/70">
                <p className="inline-flex items-center gap-1.5">
                  <span>Made with</span>
                  <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                  <span>by {yourName || 'Yours'}</span>
                </p>
              </footer>
            </main>
          )}
        </AnimatePresence>
      )}

      <MusicPlayerButton
        hasMusic={Boolean(musicUrl)}
        isMuted={isMuted}
        onToggle={toggleMute}
      />
    </div>
  );
}
