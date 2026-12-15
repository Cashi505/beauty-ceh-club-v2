import { useCallback, useEffect, useState } from 'react';
import { clubData } from './data/clubData';
import { initAnalytics, trackEvent } from './lib/analytics';
import { useLenis } from './lib/useLenis';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DirectionsSection } from './components/DirectionsSection';
import { PosterSection } from './components/PosterSection';
import { LibrarySection } from './components/LibrarySection';
import { CommunitySection } from './components/CommunitySection';
import { FounderSection } from './components/FounderSection';
import { ReviewsSection } from './components/ReviewsSection';
import { PricingFaqSection } from './components/PricingFaqSection';
import { Footer } from './components/Footer';
import { MobileStickyCta } from './components/MobileStickyCta';
import { JoinClubModal } from './components/JoinClubModal';

export default function App() {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedTariffId, setSelectedTariffId] = useState<string>('3m');

  const isAnyModalOpen =
    isJoinModalOpen || isLessonModalOpen || isVideoModalOpen;
  const isOverlayOpen = isAnyModalOpen || isMobileMenuOpen;

  useLenis(isOverlayOpen);

  useEffect(() => {
    initAnalytics(clubData.analytics);
  }, []);

  const openJoinModal = useCallback((tariffId = '3m') => {
    setSelectedTariffId(tariffId);
    setIsJoinModalOpen(true);
    trackEvent('open_join_modal', { tariffId });
  }, []);

  const closeJoinModal = useCallback(() => {
    setIsJoinModalOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-milk text-ink">
      <Navbar
        onJoinClick={() => openJoinModal('3m')}
        onMobileMenuChange={setIsMobileMenuOpen}
      />

      <main>
        <HeroSection onJoinClick={() => openJoinModal('3m')} />
        <DirectionsSection />
        <PosterSection
          onJoinClick={(tariffId) => openJoinModal(tariffId ?? '3m')}
        />
        <LibrarySection
          onJoinClick={() => openJoinModal('3m')}
          onModalOpenChange={setIsLessonModalOpen}
        />
        <CommunitySection />
        <FounderSection />
        <ReviewsSection
          onJoinClick={() => openJoinModal('3m')}
          onModalOpenChange={setIsVideoModalOpen}
        />
        <PricingFaqSection onJoinClick={(tariffId) => openJoinModal(tariffId)} />
      </main>

      <Footer onJoinClick={() => openJoinModal('3m')} />

      <MobileStickyCta
        onJoinClick={() => openJoinModal('3m')}
        isModalOpen={isOverlayOpen}
      />

      <JoinClubModal
        isOpen={isJoinModalOpen}
        initialTariffId={selectedTariffId}
        onClose={closeJoinModal}
      />
    </div>
  );
}
