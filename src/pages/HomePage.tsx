import { CertificationsSection } from '../components/CertificationsSection';
import { FooterSection } from '../components/FooterSection';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { ProcessAndProfileSection } from '../components/ProcessAndProfileSection';
import { SelectedWorksSection } from '../components/SelectedWorksSection';
import { certificationsData, profileData, projectsData } from '../schemas/content';

export function HomePage() {
  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      <Navbar
        hasCertifications={certificationsData.length > 0}
        brandName={profileData.identity.fullName}
      />
      <main id="main-content">
        <HeroSection
          profile={profileData}
          projects={projectsData}
          hasCertifications={certificationsData.length > 0}
          includeNavbar={false}
        />
        <SelectedWorksSection projects={projectsData} profile={profileData} />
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
