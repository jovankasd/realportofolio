import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CertificationsSection } from '../components/CertificationsSection';
import { FooterSection } from '../components/FooterSection';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { ProcessAndProfileSection } from '../components/ProcessAndProfileSection';
import { SelectedWorksSection } from '../components/SelectedWorksSection';
import { certificationsData, profileData, projectsData } from '../schemas/content';

export function HomePage() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (target && typeof target.scrollIntoView === 'function') {
      const prefersReduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <Navbar
        hasCertifications={certificationsData.length > 0}
        brandName={profileData.identity.shortBrand}
      />
      <main>
        <HeroSection
          profile={profileData}
          projectCount={projectsData.length}
          hasCertifications={certificationsData.length > 0}
          includeNavbar={false}
        />
        <SelectedWorksSection projects={projectsData} />
        <ProcessAndProfileSection
          profile={profileData}
          certificationCount={certificationsData.length}
        />
        <CertificationsSection certifications={certificationsData} />
      </main>
      <FooterSection profile={profileData} />
    </div>
  );
}
