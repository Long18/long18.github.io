import { useSearchParams } from 'react-router';

import '../admin-about.css';

import { AboutSectionHeaderView } from './about-section-header-view';
import { type AboutTab, parseAboutTab } from './about-tab';
import { EducationTab } from './education-tab';
import { ExperienceTab } from './experience-tab';
import { ProfileTab } from './profile-tab';
import { SkillsTab } from './skills-tab';

export function AboutSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseAboutTab(searchParams.get('tab'));

  const onTabChange = (next: AboutTab) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'profile') {
      params.delete('tab');
    } else {
      params.set('tab', next);
    }
    setSearchParams(params, { replace: true });
  };

  return (
    <div>
      <AboutSectionHeaderView tab={tab} onTabChange={onTabChange} />
      {tab === 'profile' ? <ProfileTab /> : null}
      {tab === 'experience' ? <ExperienceTab /> : null}
      {tab === 'education' ? <EducationTab /> : null}
      {tab === 'skills' ? <SkillsTab /> : null}
    </div>
  );
}