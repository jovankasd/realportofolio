import { CertificationsSection } from '../components/CertificationsSection';
import { FooterSection } from '../components/FooterSection';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { ProcessAndProfileSection } from '../components/ProcessAndProfileSection';
import { SelectedWorksSection } from '../components/SelectedWorksSection';
import { DUMMY_CERTIFICATIONS_COUNT } from '../data/dummyCertifications';
import { certificationsData, profileData, projectsData } from '../schemas/content';

export function HomePage() {
  const activeCertCount = certificationsData.length || DUMMY_CERTIFICATIONS_COUNT;

  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      <Navbar hasCertifications brandName={profileData.identity.fullName} />
      <main id="main-content">
        <HeroSection
          profile={profileData}
          projects={projectsData}
          hasCertifications
          includeNavbar={false}
        />
        <SelectedWorksSection projects={projectsData} profile={profileData} />
        <ProcessAndProfileSection
          profile={profileData}
          certificationCount={activeCertCount}
        />
        <CertificationsSection
          certifications={certificationsData}
          showSamplesWhenEmpty
        />
      </main>
      <FooterSection profile={profileData} />
    </div>
  );
}
