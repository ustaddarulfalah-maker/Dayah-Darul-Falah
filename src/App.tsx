/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProfileSection } from './components/ProfileSection';
import { ProgramsSection } from './components/ProgramsSection';
import { RegistrationSection } from './components/RegistrationSection';
import { ScheduleSection } from './components/ScheduleSection';
import {
  DEFAULT_GALLERY,
  DEFAULT_PROGRAMS,
  DEFAULT_SCHEDULES,
} from './data/defaultContent';
import {
  fetchPublicGallery,
  fetchPublicPrograms,
  fetchPublicSchedules,
} from './lib/firestoreService';
import type { GalleryItem, ProgramItem, ScheduleItem } from './types/pesantren';

export default function App() {
  const [view, setView] = useState<'public' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'public'
  );
  const [programs, setPrograms] = useState<ProgramItem[]>(DEFAULT_PROGRAMS);
  const [schedules, setSchedules] = useState<ScheduleItem[]>(DEFAULT_SCHEDULES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [hasDbContent, setHasDbContent] = useState(false);

  const loadContent = useCallback(async () => {
    const [progRes, schRes, galRes] = await Promise.all([
      fetchPublicPrograms(),
      fetchPublicSchedules(),
      fetchPublicGallery(),
    ]);
    setPrograms(progRes.items);
    setSchedules(schRes.items);
    setGallery(galRes.items);
    setHasDbContent(progRes.fromDb || schRes.fromDb || galRes.fromDb);
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setView('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdmin = () => {
    setView('admin');
    window.location.hash = '#admin';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closeAdmin = () => {
    setView('public');
    if (window.location.hash === '#admin') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {view === 'admin' ? (
          <AdminDashboard
            programs={programs}
            schedules={schedules}
            gallery={gallery}
            hasDbContent={hasDbContent}
            onRefreshContent={loadContent}
            onClose={closeAdmin}
          />
        ) : (
          <div className="min-h-screen flex flex-col bg-[#E8F5EC] text-[#0D2B1B]">
            <Navbar onOpenAdmin={openAdmin} />
            <main className="flex-1">
              <HeroSection />
              <ProfileSection />
              <ProgramsSection programs={programs} />
              <ScheduleSection schedules={schedules} />
              <GallerySection items={gallery} />
              <RegistrationSection programs={programs} />
            </main>
            <Footer onOpenAdmin={openAdmin} />
          </div>
        )}
      </MotionConfig>
    </ErrorBoundary>
  );
}
