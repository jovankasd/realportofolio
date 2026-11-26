import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CertificationsSection } from '../components/CertificationsSection';
import { FooterSection } from '../components/FooterSection';
import { HeroSection } from '../components/HeroSection';
import { ProcessAndProfileSection } from '../components/ProcessAndProfileSection';
import { SelectedWorksSection } from '../components/SelectedWorksSection';
import certificationsRaw from '../data/certifications.json';
import profileRaw from '../data/profile.json';
import projectsRaw from '../data/projects.json';
import {
  type Certification,
  type ProfileData,
  type Project,
  validateCertifications,
  validateProfile,
  validateProjects,
} from '../schemas/content';

const defaultProfile = validateProfile(profileRaw);
const defaultProjects = validateProjects(projectsRaw);
const defaultCertifications = validateCertifications(certificationsRaw);

export interface HomePageProps {
  profile?: ProfileData;
  projects?: Project[];
  certifications?: Certification[];
}

export function HomePage({
  profile = defaultProfile,
  projects = defaultProjects,
  certifications = defaultCertifications,
}: HomePageProps) {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <main>
        <HeroSection
          profile={profile}
          projectCount={projects.length}
          hasCertifications={certifications.length > 0}
        />
        <SelectedWorksSection projects={projects} />
        <ProcessAndProfileSection profile={profile} certificationCount={certifications.length} />
        <CertificationsSection certifications={certifications} />
      </main>
      <FooterSection profile={profile} />
    </div>
  );
}
