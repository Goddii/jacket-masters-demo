import { MotionConfig } from 'framer-motion';
import HeroSection from './components/HeroSection';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full font-sans text-white">
        <HeroSection />
      </div>
    </MotionConfig>
  );
}
