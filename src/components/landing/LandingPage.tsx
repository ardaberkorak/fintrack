import { DesktopLanding } from './DesktopLanding';
import { MobileLanding } from './MobileLanding';

interface LandingPageProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function LandingPage({ onOpenLogin, onOpenRegister }: LandingPageProps) {
  return (
    <>
      <DesktopLanding onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
      <MobileLanding onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
    </>
  );
}
