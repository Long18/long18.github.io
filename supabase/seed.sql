-- Seed: legacy portfolio content (English; Vietnamese where catalog provides it)
BEGIN;

INSERT INTO public.profile (id, display_name, full_name, role, location, statement, email, phone, birthday, links, avatar_path, resume_path, resume_url) VALUES (
  'a1000000-0000-4000-8000-000000000001',
  'William',
  'Lê Nguyễn Thành Long',
  '{"en": "Game Developer"}'::jsonb,
  '{"en": "Ho Chi Minh City"}'::jsonb,
  '{"en": "Passionate game developer with a solid background in Unreal Engine and Unity. I build scalable gameplay with SOLID principles and ship titles from studio client work to store releases."}'::jsonb,
  'us.thanhlong18@gmail.com',
  '+84 918 399 443',
  '2000-06-18',
  '[{"label": "GitHub", "url": "https://github.com/long18"}, {"label": "Facebook", "url": "https://www.facebook.com/William.2418/"}, {"label": "Twitter", "url": "https://twitter.com/Willlee186"}, {"label": "LinkedIn", "url": "https://www.linkedin.com/in/william186/"}, {"label": "Phone", "url": "tel:+84918399443"}]'::jsonb,
  'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/avatar.png',
  '/assets/resume/William_Resume.pdf',
  NULL
);
INSERT INTO public.category (id, slug, label, sort, published) VALUES ('b1000001-0000-4000-8000-000000000001', 'game', '{"en": "Game", "vi": "Game"}'::jsonb, 1, true);
INSERT INTO public.category (id, slug, label, sort, published) VALUES ('b1000001-0000-4000-8000-000000000002', 'app', '{"en": "App", "vi": "Ứng dụng"}'::jsonb, 2, true);
INSERT INTO public.category (id, slug, label, sort, published) VALUES ('b1000001-0000-4000-8000-000000000003', 'web', '{"en": "Web", "vi": "Web"}'::jsonb, 3, true);
INSERT INTO public.category (id, slug, label, sort, published) VALUES ('b1000001-0000-4000-8000-000000000004', 'tool', '{"en": "Tool", "vi": "Công cụ"}'::jsonb, 4, true);

INSERT INTO public.experience (id, company, role, started_on, ended_on, summary, highlights, tech, sort) VALUES ('e1000001-0000-4000-8000-000000000001', 'Amanotes Pte. Ltd.', '{"en": "Unity Developer"}'::jsonb, '2025-01', NULL, '{"en": "Builds core gameplay and tooling for Amanotes simple music games in Ho Chi Minh City."}'::jsonb, '[{"en": "Shipped scalable gameplay systems for live titles."}, {"en": "Integrated A/B testing hooks for product experiments."}, {"en": "Partnered with designers and artists on feature delivery."}]'::jsonb, ARRAY['Unity', 'C#', 'Agile']::text[], 1);
INSERT INTO public.experience (id, company, role, started_on, ended_on, summary, highlights, tech, sort) VALUES ('e1000002-0000-4000-8000-000000000002', 'PlayAd Co., Ltd.', '{"en": "Game Engineer"}'::jsonb, '2024-05', '2025-01', '{"en": "Shipped casual and hybrid-casual Unity titles with a small team in Ho Chi Minh City."}'::jsonb, '[{"en": "Managed delivery with GitHub Projects and pull-request reviews."}, {"en": "Applied SOLID patterns to keep gameplay code maintainable."}, {"en": "Collaborated with a game designer on level tuning."}]'::jsonb, ARRAY['Unity', 'C#', 'Git', 'GitHub']::text[], 2);
INSERT INTO public.experience (id, company, role, started_on, ended_on, summary, highlights, tech, sort) VALUES ('e1000003-0000-4000-8000-000000000003', 'Indigames Inc.', '{"en": "Game Developer"}'::jsonb, '2022-06', '2024-04', '{"en": "Delivered Unity and Unreal client work from RPG systems to hypercasual prototypes."}'::jsonb, '[{"en": "Built quest, battle, and progression systems for a mid-core RPG."}, {"en": "Ran CI/CD pipelines for automated builds and releases."}, {"en": "Ported and optimized titles for multiple platforms."}]'::jsonb, ARRAY['Unity', 'Unreal Engine', 'C#', 'C++', 'Git']::text[], 3);
INSERT INTO public.experience (id, company, role, started_on, ended_on, summary, highlights, tech, sort) VALUES ('e1000004-0000-4000-8000-000000000004', 'Indigames Inc.', '{"en": "Trainee Game Developer"}'::jsonb, '2022-04', '2022-06', '{"en": "Trainee rotation learning production workflow and Unity fundamentals."}'::jsonb, '[{"en": "Completed Unity Learn coursework and tutorial mini-games."}, {"en": "Supported level design collaboration with designers."}, {"en": "Used git for team submissions."}]'::jsonb, ARRAY['Unity', 'C#', 'Git']::text[], 4);

INSERT INTO public.education (id, school, degree, started_on, ended_on, note) VALUES ('edu100000-0000-4000-8000-000000000001', 'HO CHI MINH CITY UNIVERSITY OF TECHNOLOGY - HUTECH', '{"en": "Engineer''s degree, Information Technology"}'::jsonb, '2018-09', '2023-09', '{"en": "Specialized: Software Engineer. GPA 3.14/4.0."}'::jsonb);

INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000001-0000-4000-8000-000000000001', 'C#', 'language', NULL, NULL, NULL, true, 1);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000002-0000-4000-8000-000000000001', 'Modern C/C++', 'language', NULL, NULL, NULL, true, 2);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000003-0000-4000-8000-000000000001', 'Java', 'language', NULL, NULL, NULL, false, 3);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000004-0000-4000-8000-000000000001', 'TypeScript', 'language', NULL, NULL, NULL, false, 4);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000005-0000-4000-8000-000000000001', 'JavaScript', 'language', NULL, NULL, NULL, false, 5);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000006-0000-4000-8000-000000000001', 'Unity', 'engine', NULL, NULL, NULL, true, 6);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000007-0000-4000-8000-000000000001', 'Unreal', 'engine', NULL, NULL, NULL, true, 7);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000008-0000-4000-8000-000000000001', 'Git', 'tool', NULL, NULL, NULL, false, 8);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000009-0000-4000-8000-000000000001', 'Github Project', 'tool', NULL, NULL, NULL, false, 9);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000010-0000-4000-8000-000000000001', 'Generative AI', 'tool', NULL, NULL, NULL, false, 10);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000011-0000-4000-8000-000000000001', 'Notion', 'tool', NULL, NULL, NULL, false, 11);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000012-0000-4000-8000-000000000001', 'Blender', 'tool', NULL, NULL, NULL, false, 12);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000013-0000-4000-8000-000000000001', 'Jira', 'tool', NULL, NULL, NULL, false, 13);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000014-0000-4000-8000-000000000001', 'Photoshop', 'tool', NULL, NULL, NULL, false, 14);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000015-0000-4000-8000-000000000001', 'Obsidian', 'tool', NULL, NULL, NULL, false, 15);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000016-0000-4000-8000-000000000001', 'OOP', 'principle', NULL, NULL, NULL, true, 16);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000017-0000-4000-8000-000000000001', 'Design Patterns', 'principle', NULL, NULL, NULL, false, 17);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000018-0000-4000-8000-000000000001', 'SOLID', 'principle', NULL, NULL, NULL, true, 18);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000019-0000-4000-8000-000000000001', 'TDD', 'principle', NULL, NULL, NULL, true, 19);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000020-0000-4000-8000-000000000001', 'DRY', 'principle', NULL, NULL, NULL, false, 20);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000021-0000-4000-8000-000000000001', 'KISS', 'principle', NULL, NULL, NULL, false, 21);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000022-0000-4000-8000-000000000001', 'YAGNI', 'principle', NULL, NULL, NULL, false, 22);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000023-0000-4000-8000-000000000001', 'Rider', 'tool', NULL, NULL, NULL, false, 23);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000024-0000-4000-8000-000000000001', 'Visual Studio', 'tool', NULL, NULL, NULL, false, 24);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000025-0000-4000-8000-000000000001', 'VS Code', 'tool', NULL, NULL, NULL, false, 25);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000026-0000-4000-8000-000000000001', 'Android Studio', 'tool', NULL, NULL, NULL, false, 26);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000027-0000-4000-8000-000000000001', 'Xcode', 'tool', NULL, NULL, NULL, false, 27);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000028-0000-4000-8000-000000000001', 'Teamwork', 'soft', NULL, NULL, NULL, false, 28);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000029-0000-4000-8000-000000000001', 'Leadership', 'soft', NULL, NULL, NULL, false, 29);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000030-0000-4000-8000-000000000001', 'Communication', 'soft', NULL, NULL, NULL, false, 30);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000031-0000-4000-8000-000000000001', 'Critical Thinking', 'soft', NULL, NULL, NULL, false, 31);
INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES ('sk000032-0000-4000-8000-000000000001', 'Problem Solving', 'soft', NULL, NULL, NULL, false, 32);

INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000001-0000-4000-8000-000000000001', 'heroic-defense', 'Heroic Defense', '{"en": "Tower defense shipped to Android and iOS with a four-person team."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2024-09', '2025-01', 4, '{"en": "Team composition includes 4 members: 2 game developers, 1 game designer, and 1 artist."}'::jsonb, '{"en": "Delivered innovative enemy behaviors and combat systems, and kept the mechanics stable."}'::jsonb, '{"en": "Tower defense shipped to Android and iOS with a four-person team."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Task Management: Successfully divided tasks clearly among the team members, ens…"}, "text": {"en": ""}}, {"title": {"en": "Agile Process: Followed Agile/Scrum methodologies to ensure smooth project deve…"}, "text": {"en": ""}}, {"title": {"en": "Gameplay Enhancements: Delivered innovative enemy behaviors and combat systems,…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity', 'Tower Defense']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.hd.heroic.defense", "appStore": "https://apps.apple.com/app/id6742034673", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "as_of", "sources": [{"store": "google_play", "source": "com.hd.heroic.defense", "value": 200000, "as_of": "2025-01", "fetched_at": null}, {"store": "app_store", "source": "6742034673", "value": 50000, "as_of": "2025-01", "fetched_at": null}]}}'::jsonb, true, true, 14);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000002-0000-4000-8000-000000000002', 'ice-breaking-battle', 'Ice Breaking Battle', '{"en": "Arcade ice battle built with a designer in three months."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2024-07', '2024-09', 2, '{"en": "Team composition includes a total of 2 members: 1 game developer and 1 game designer."}'::jsonb, '{"en": "Introduced complex enemy behaviors and built the reward flow, including currency sync and gem-to-coin conversion."}'::jsonb, '{"en": "Arcade ice battle built with a designer in three months."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Enhanced Gameplay Experience: Introduced complex enemy behaviors: Making the ga…"}, "text": {"en": ""}}, {"title": {"en": "Level Design Excellence: Designed and balanced multiple levels: Offering divers…"}, "text": {"en": ""}}, {"title": {"en": "Reward System Optimization: Built dynamic reward systems: Including currency sy…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.ibb.ice.breaking.battle", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "as_of", "sources": [{"store": "google_play", "source": "com.ibb.ice.breaking.battle", "value": 50000, "as_of": "2025-01", "fetched_at": null}]}}'::jsonb, true, true, 15);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000003-0000-4000-8000-000000000003', 'metame-amusement-park', 'Metame Amusement Park', '{"en": "A virtual amusement park, built with a front-end team of three.", "vi": "Công viên giải trí ảo, làm cùng team front-end 3 người."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unreal', '2023-02', '2024-04', NULL, '{"en": "Team composition includes a total of 4 individuals, with 3 working in the front-end team and 1 serving as a tester."}'::jsonb, '{"en": "Added accept buttons, hints, and passcode popups on the front-end team."}'::jsonb, '{"en": "A virtual amusement park, built with a front-end team of three.", "vi": "Công viên giải trí ảo, làm cùng team front-end 3 người."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Enhanced User Experience: Added accept buttons and various hints: Making the us…"}, "text": {"en": ""}}, {"title": {"en": "Improved Audio and Visuals: Integrated various audio effects and sound setups: …"}, "text": {"en": ""}}, {"title": {"en": "Increased Interactivity: Added interactive elements like passcode hints and pop…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unreal Engine']::text[], '{"store": null, "site": "https://www.metame.ne.jp/start", "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 17);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000004-0000-4000-8000-000000000004', 'crypto-quest', 'Crypto Quest', '{"en": "A turn-based RPG in the spirit of Dragon Quest, with quests, skills and online p", "vi": "RPG theo lượt kiểu Dragon Quest, có quest, skill và online."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2023-05', '2024-02', NULL, '{"en": "This game, inspired by Dragon Quest, operates in turns and incorporates various intricate elements such as quests, abilities, characters, and networking features."}'::jsonb, '{"en": ""}'::jsonb, '{"en": "A turn-based RPG in the spirit of Dragon Quest, with quests, skills and online play.", "vi": "RPG theo lượt kiểu Dragon Quest, có quest, skill và online."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Successfully delivered the CryptoQuest project to the client, meeting all requi…"}, "text": {"en": ""}}, {"title": {"en": "Recognized for outstanding teamwork and contributions during project developmen…"}, "text": {"en": ""}}, {"title": {"en": "Played a vital role in ensuring the quality and functionality of the game, cont…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": "https://crypto-quest.org/", "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 18);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000005-0000-4000-8000-000000000005', 'fire-fire-fire', 'Fire Fire Fire', '{"en": "A casual game for GMO Media''s Kantan Game site; meshes cut down for faster loads", "vi": "Game casual cho Kantan Game (GMO Media); giảm mesh cho load nhanh hơn."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2023-01', '2024-06', NULL, '{"en": "Kantan Game is a website offering a variety of casual games and daily quizzes. It features easy-to-play games designed for quick entertainment. The site is managed by GMO Media, Inc., providing a use…"}'::jsonb, '{"en": "Reduced mesh complexity: a 40% performance gain and a 25% shorter load."}'::jsonb, '{"en": "A casual game for GMO Media''s Kantan Game site; meshes cut down for faster loads.", "vi": "Game casual cho Kantan Game (GMO Media); giảm mesh cho load nhanh hơn."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Successfully reduced the complexity of 3D object meshes, resulting in a 40% imp…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": "https://kantan.game/easygame", "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 16);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000006-0000-4000-8000-000000000006', 'the-brave', 'The Brave', '{"en": "A casual runner for Kantan Game, with ad rewards I built.", "vi": "Runner casual cho Kantan Game, có hệ thống thưởng qua quảng cáo."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2023-01', '2023-06', NULL, '{"en": "Kantan Game is a website offering a variety of casual games and daily quizzes. It features easy-to-play games designed for quick entertainment. The site is managed by GMO Media, Inc., providing a use…"}'::jsonb, '{"en": "Built the ad rewards for this Kantan Game runner."}'::jsonb, '{"en": "A casual runner for Kantan Game, with ad rewards I built.", "vi": "Runner casual cho Kantan Game, có hệ thống thưởng qua quảng cáo."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Developed a item rewards to improve gaming functionality, resulting in a more s…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": "https://kantan.game/easygame", "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 19);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000007-0000-4000-8000-000000000007', 'betakuma', 'Betakuma - Super Avoidance', '{"en": "A dodging game for Kantan Game, with a new inventory.", "vi": "Game né cho Kantan Game, có inventory mới."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2023-01', '2023-06', NULL, '{"en": "Kantan Game is a website offering a variety of casual games and daily quizzes. It features easy-to-play games designed for quick entertainment. The site is managed by GMO Media, Inc., providing a use…"}'::jsonb, '{"en": "Developed a new inventory system for this Kantan Game dodger."}'::jsonb, '{"en": "A dodging game for Kantan Game, with a new inventory.", "vi": "Game né cho Kantan Game, có inventory mới."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Developed a new inventory system to enhance gameplay functionality, resulting i…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": "https://kantan.game/easygame", "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 20);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000008-0000-4000-8000-000000000008', 'mugen-horror', 'Mugen Horror', '{"en": "Explore haunted places, solve puzzles, then fight the ghost behind the door.", "vi": "Khám phá chỗ ma ám, giải đố, rồi đánh con ma sau cánh cửa."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2023-06', '2023-11', NULL, '{"en": "This multi-genre game allows players to explore haunted locations, uncover their stories, and defeat main ghosts. In each level, players begin by searching and solving puzzles to find the key to the …"}'::jsonb, '{"en": "Built the scene loading flow, enemy stats, and new enemy and boss skills."}'::jsonb, '{"en": "Explore haunted places, solve puzzles, then fight the ghost behind the door.", "vi": "Khám phá chỗ ma ám, giải đố, rồi đánh con ma sau cánh cửa."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Developed and implemented a scene loading system that significantly improved ga…"}, "text": {"en": ""}}, {"title": {"en": "Successfully integrated enemy stats using the existing game ability system"}, "text": {"en": ""}}, {"title": {"en": "implemented new enemy and boss skills that leveraged the game ability system, e…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": "https://twitter.com/hashtag/%E3%82%80%E3%81%92%E3%81%9F%E3%82%93?src=hashtag_click", "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 21);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000009-0000-4000-8000-000000000009', 'matching-casino', 'Matching Casino - Baccarat', '{"en": "A game streamers and viewers play together live.", "vi": "Game cho streamer và người xem chơi chung khi live."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2022-07', '2023-01', NULL, '{"en": "This gaming platform enables streamers and viewers to actively participate together, enriching the live streaming experience. Viewers receive gifts from the streamer within the game, amplifying inter…"}'::jsonb, '{"en": ""}'::jsonb, '{"en": "A game streamers and viewers play together live.", "vi": "Game cho streamer và người xem chơi chung khi live."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Successfully delivered the project to the client, meeting all requirements and …"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": "https://kantan.game/easygame/game/483", "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 22);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000010-0000-4000-8000-000000000010', 'pino-racing', 'Pino Racing', '{"en": "A WebGL racing game for Morinaga''s Pino ice cream campaign, opened from a QR cod", "vi": "Game đua WebGL cho chiến dịch kem Pino của Morinaga, quét QR trên nắp để chơi."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2022-05', '2022-09', NULL, '{"en": "Introducing Morinaga Milk''s latest innovation: the \"Pino Game\" campaign. Embark on a digital adventure like never before with our limited-time package, launching October 3rd 2022. Simply scan the QR …"}'::jsonb, '{"en": "Integrated PathCreator for the track, a WebGL template for the campaign page, and the stick item''s fall."}'::jsonb, '{"en": "A WebGL racing game for Morinaga''s Pino ice cream campaign, opened from a QR code on the lid.", "vi": "Game đua WebGL cho chiến dịch kem Pino của Morinaga, quét QR trên nắp để chơi."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Successfully integrated PathCreator for dynamic map creation and integrated Twi…"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": "https://long18.github.io/Pino-Racing/", "source": null, "video": null, "play": "/Games/PinoRacing/index.html"}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 23);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000011-0000-4000-8000-000000000011', 'hunting-animal', 'Hunting Animal', '{"en": "A team game made by three students.", "vi": "Game làm chung với 2 bạn học."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2021-07', '2021-07', 3, '{"en": "Team composition includes a total of 3 individuals, with 3 working in the front-end team."}'::jsonb, '{"en": "Collaborated on the gameplay and the interface for a three-student game."}'::jsonb, '{"en": "A team game made by three students.", "vi": "Game làm chung với 2 bạn học."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Collaborated with the team to create gameplay"}, "text": {"en": ""}}, {"title": {"en": "GUI enhancements for improved user experience"}, "text": {"en": ""}}, {"title": {"en": "Updates to UI elements, ensuring a modern and intuitive design"}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": null, "source": "https://github.com/Long18/Game-ban-ca", "video": null, "play": "/Games/HutingAnimal/index.html"}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 27);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000012-0000-4000-8000-000000000012', 'toilet-tap-tap', 'Toilet Tap Tap', '{"en": "I fly through rolls of toilet paper.", "vi": "Tôi bay qua các cuộn giấy vệ sinh."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2020-06', '2020-06', NULL, '{"en": "The objective of the game is to control a boy flying through rolls of paper. If the boy touches an obstacle, the game ends. Each time the boy passes through a pair of papers, the player earns one poi…"}'::jsonb, '{"en": ""}'::jsonb, '{"en": "I fly through rolls of toilet paper.", "vi": "Tôi bay qua các cuộn giấy vệ sinh."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Delivered production-ready gameplay systems."}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": null, "source": "https://github.com/Long18/Toilet-Tap-Tap", "video": null, "play": "/Games/ToiletTapTap/index.html"}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 28);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000013-0000-4000-8000-000000000013', 'doggy-movement', 'Doggy Movement', '{"en": "A self-taught exercise in character movement.", "vi": "Bài tự học về di chuyển nhân vật."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2020-03', '2020-03', NULL, '{"en": "Self-Education."}'::jsonb, '{"en": ""}'::jsonb, '{"en": "A self-taught exercise in character movement.", "vi": "Bài tự học về di chuyển nhân vật."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Delivered production-ready gameplay systems."}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": null, "source": "https://github.com/Long18/Doggy-Movement", "video": null, "play": "/Games/DoggyMovement/index.html"}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 29);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000014-0000-4000-8000-000000000014', 'home-with-grandma', 'Home With Grandma', '{"en": "A small game about staying home during COVID-19.", "vi": "Game nhỏ về những ngày ở nhà mùa COVID."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2021-01', '2021-01', NULL, '{"en": "In late December 2019, the COVID-19 pandemic, caused by the SARS-CoV-2 virus, began to spread globally. Originating from the first cluster of cases recorded in the city of Wuhan, located in central C…"}'::jsonb, '{"en": ""}'::jsonb, '{"en": "A small game about staying home during COVID-19.", "vi": "Game nhỏ về những ngày ở nhà mùa COVID."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Delivered production-ready gameplay systems."}, "text": {"en": ""}}]'::jsonb, ARRAY['Unity']::text[], '{"store": null, "site": null, "source": "https://github.com/Long18/Save_Grandmother", "video": null, "play": "/Games/HomeWithGrandma/index.html"}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 24);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000015-0000-4000-8000-000000000015', 'ffats', 'FFATS', '{"en": "An Android food delivery app for customers, restaurants and shippers.", "vi": "App giao đồ ăn Android cho khách, quán và shipper."}'::jsonb, 'b1000001-0000-4000-8000-000000000002', 'Android', '2021-12', '2021-12', NULL, '{"en": "The ultimate food delivery solution powered by Android Studio. With seamless functionality for customers, restaurants, and shippers, we''re revolutionizing the dining experience. Browse, order, and tr…"}'::jsonb, '{"en": "Researched OpenStreetMap data and the Google Maps API for the delivery routes."}'::jsonb, '{"en": "An Android food delivery app for customers, restaurants and shippers.", "vi": "App giao đồ ăn Android cho khách, quán và shipper."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Research and use map data retrived form OpenStreetMap"}, "text": {"en": ""}}, {"title": {"en": "Understand how to use Google map API"}, "text": {"en": ""}}, {"title": {"en": "Understand Dikstra''s Algorithm"}, "text": {"en": ""}}]'::jsonb, ARRAY['Android Studio']::text[], '{"store": null, "site": null, "source": "https://github.com/Long18/FFAST_Food_Delivering", "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 25);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000016-0000-4000-8000-000000000016', 'fitness-scheduler', 'Fitness Scheduler & Time Management', '{"en": "An Android app that plans group workouts by muscle group.", "vi": "App Android lên lịch tập nhóm theo nhóm cơ."}'::jsonb, 'b1000001-0000-4000-8000-000000000002', 'Android', '2021-07', '2021-07', NULL, '{"en": "Our application aims to streamline the process of scheduling and managing group workout sessions. Traditionally, individuals manually select exercise days and routines for each muscle group, then rec…"}'::jsonb, '{"en": ""}'::jsonb, '{"en": "An Android app that plans group workouts by muscle group.", "vi": "App Android lên lịch tập nhóm theo nhóm cơ."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Programmable in Java and Android Studio"}, "text": {"en": ""}}, {"title": {"en": "The fundamentals of XML"}, "text": {"en": ""}}, {"title": {"en": "Master the key Android SDK principles"}, "text": {"en": ""}}]'::jsonb, ARRAY['Android Studio']::text[], '{"store": null, "site": null, "source": "https://github.com/Long18/FitnessCare", "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 26);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000017-0000-4000-8000-000000000017', 'melody-connect', 'Melody Connect: Tile Master', '{"en": "Match tiles, find the connection, and bring your melody to life."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2026-01', NULL, NULL, '{"en": ""}'::jsonb, '{"en": "Built the editor workflow that publishes remote config and level packs for Melody Connect.", "vi": "Làm luồng trong editor để đăng cấu hình từ xa và gói màn chơi cho Melody Connect."}'::jsonb, '{"en": "Match tiles, find the connection, and bring your melody to life."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity', 'C#']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.ngd.connectmusic", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, true, true, 1);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000018-0000-4000-8000-000000000018', 'dopameme', 'Dopameme: Rhythm Meme Story', '{"en": "Tap to the beat in a chill meme rhythm game.", "vi": "Game rhythm meme, bấm theo nhạc cho chill."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2026-01', NULL, NULL, '{"en": ""}'::jsonb, '{"en": ""}'::jsonb, '{"en": "Tap to the beat in a chill meme rhythm game.", "vi": "Game rhythm meme, bấm theo nhạc cho chill."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.ngd.rhythm.dopameme", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 2);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000019-0000-4000-8000-000000000019', 'jewel-sort', 'Jewel Sort: Color Melody', '{"en": "Sort gems, reveal pixel art, play songs.", "vi": "Xếp đá màu, mở pixel art, nghe nhạc."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2026-01', NULL, NULL, '{"en": ""}'::jsonb, '{"en": ""}'::jsonb, '{"en": "Sort gems, reveal pixel art, play songs.", "vi": "Xếp đá màu, mở pixel art, nghe nhạc."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.ngd.sortmusic", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 3);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000020-0000-4000-8000-000000000020', 'decor-room', 'Decor Room: Animal Music Party', '{"en": "Decorate rooms and unlock the songs behind them.", "vi": "Trang trí phòng, mở khóa bài hát."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2026-01', NULL, NULL, '{"en": ""}'::jsonb, '{"en": "Shipped Decor Room updates, including the daily reward, and the tool that sorts generated room art back onto the Unity scene.", "vi": "Giao bản Decor Room có phần thưởng ngày, và công cụ sắp mảnh phòng sinh ra về đúng chỗ trên scene Unity."}'::jsonb, '{"en": "Decorate rooms and unlock the songs behind them.", "vi": "Trang trí phòng, mở khóa bài hát."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.ngd.capybaradream", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 4);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000021-0000-4000-8000-000000000021', 'tap-music', 'Tap Music', '{"en": "Tap tiles to clear the board and reveal art with a song.", "vi": "Bấm tile dọn bàn, mở tranh kèm bài hát."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2026-01', NULL, NULL, '{"en": ""}'::jsonb, '{"en": ""}'::jsonb, '{"en": "Tap tiles to clear the board and reveal art with a song.", "vi": "Bấm tile dọn bàn, mở tranh kèm bài hát."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.ngd.tapmusic", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 6);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000022-0000-4000-8000-000000000022', 'word-music', 'Word Music: Puzzle Melody', '{"en": "Swipe words to uncover a hidden track.", "vi": "Vuốt chữ để mở dần bài nhạc ẩn."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2026-01', NULL, NULL, '{"en": ""}'::jsonb, '{"en": ""}'::jsonb, '{"en": "Swipe words to uncover a hidden track.", "vi": "Vuốt chữ để mở dần bài nhạc ẩn."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.core.wordmusic", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 7);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000023-0000-4000-8000-000000000023', 'cat-band', 'Cat Band: Live Concert', '{"en": "Catch the beat and tour the world with a cat band.", "vi": "Bắt nhịp và đi tour cùng ban nhạc mèo."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2026-01', NULL, NULL, '{"en": ""}'::jsonb, '{"en": ""}'::jsonb, '{"en": "Catch the beat and tour the world with a cat band.", "vi": "Bắt nhịp và đi tour cùng ban nhạc mèo."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.echo.catband", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 8);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000024-0000-4000-8000-000000000024', 'singing-cats', 'The Singing Cats: Idle Gacha', '{"en": "Two singing cats, an idle gacha and a lot of meowing.", "vi": "Hai bé mèo hát, idle gacha, meo meo cả ngày."}'::jsonb, 'b1000001-0000-4000-8000-000000000001', 'Unity', '2025-05', NULL, NULL, '{"en": ""}'::jsonb, '{"en": ""}'::jsonb, '{"en": "Two singing cats, an idle gacha and a lot of meowing.", "vi": "Hai bé mèo hát, idle gacha, meo meo cả ngày."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Unity']::text[], '{"store": "https://play.google.com/store/apps/details?id=com.echo.duetcatsgacha", "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 9);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000025-0000-4000-8000-000000000025', 'amakara', 'AmaKara', '{"en": "The company''s internal karaoke app, built on my own time.", "vi": "App karaoke nội bộ công ty, mình làm ngoài giờ."}'::jsonb, 'b1000001-0000-4000-8000-000000000003', 'Next.js', '2026-01', NULL, 1, '{"en": ""}'::jsonb, '{"en": "Built the karaoke room: the TV shows a code, phones join, and one queue stays in sync.", "vi": "Làm phòng karaoke: TV hiện mã, điện thoại vào phòng, một hàng chờ hát đồng bộ."}'::jsonb, '{"en": "The company''s internal karaoke app, built on my own time.", "vi": "App karaoke nội bộ công ty, mình làm ngoài giờ."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['Next.js', 'React', 'Tailwind', 'Elysia', 'Redis']::text[], '{"store": null, "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 10);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000026-0000-4000-8000-000000000026', 'fairpay', 'FairPay', '{"en": "Track debts and split shared expenses.", "vi": "Ghi nợ và chia tiền chung."}'::jsonb, 'b1000001-0000-4000-8000-000000000003', 'React', '2026-01', NULL, 1, '{"en": ""}'::jsonb, '{"en": "Built the expense-sharing app: split a bill equally or by exact amounts, and keep the group in sync.", "vi": "Làm app chia tiền: chia đều hoặc theo số cụ thể, nhóm cập nhật cùng lúc."}'::jsonb, '{"en": "Track debts and split shared expenses.", "vi": "Ghi nợ và chia tiền chung."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['React', 'TypeScript', 'Refine', 'Supabase']::text[], '{"store": null, "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 11);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000027-0000-4000-8000-000000000027', 'team-building-2025', 'NGD Team Building 2025', '{"en": "A dashboard for the 2025 team event.", "vi": "Bảng điều khiển cho đợt team building 2025."}'::jsonb, 'b1000001-0000-4000-8000-000000000003', 'React', '2025', NULL, 1, '{"en": ""}'::jsonb, '{"en": "Built the event dashboard for the schedule, rooms, and who was in each room.", "vi": "Làm bảng cho lịch, phòng, và người trong từng phòng."}'::jsonb, '{"en": "A dashboard for the 2025 team event.", "vi": "Bảng điều khiển cho đợt team building 2025."}'::jsonb, '{"en": ""}'::jsonb, '[]'::jsonb, ARRAY['React', 'TypeScript', 'Vite', 'Tailwind']::text[], '{"store": null, "site": null, "source": "https://github.com/Long18/team-building-2025", "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 12);

INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000028-0000-4000-8000-000000000028', 'decor-room-assets', 'Decor Room asset tool', '{"en": "The tool that generates Decor Room art and sorts it back onto the scene.", "vi": "Công cụ tạo hình Decor Room và xếp lại lên scene."}'::jsonb, 'b1000001-0000-4000-8000-000000000004', 'React', '2026-07', NULL, 1, '{"en": ""}'::jsonb, '{"en": "Built the internal tool that runs the Decor Room art workflow and places the generated art back on the Unity scene.", "vi": "Làm công cụ nội bộ chạy quy trình hình Decor Room và đặt hình đã tạo lại lên scene Unity."}'::jsonb, '{"en": "The tool that generates Decor Room art and sorts it back onto the scene.", "vi": "Công cụ tạo hình Decor Room và xếp lại lên scene."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Workflow", "vi": "Quy trình"}, "text": {"en": "A web app that runs the Decor Room asset workflow.", "vi": "Web chạy quy trình asset của Decor Room."}}, {"title": {"en": "Scene", "vi": "Scene"}, "text": {"en": "Places the generated room art back on the Unity scene.", "vi": "Đặt hình phòng đã tạo lại lên scene Unity."}}]'::jsonb, ARRAY['React', 'TypeScript', 'Vite', 'NestJS']::text[], '{"store": null, "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 5);
INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note, role, summary, outcome, highlights, tech, links, metrics, featured, published, sort) VALUES ('p1000029-0000-4000-8000-000000000029', 'music-night', 'Music Night', '{"en": "An internal app for booking the music studio.", "vi": "Ứng dụng nội bộ để đặt lịch phòng nhạc."}'::jsonb, 'b1000001-0000-4000-8000-000000000003', 'Next.js', '2026-08', NULL, 1, '{"en": ""}'::jsonb, '{"en": "Built the booking app: leaders reserve a studio slot, and admins manage events, venues, and teams.", "vi": "Làm ứng dụng đặt lịch: trưởng nhóm giữ chỗ phòng nhạc, admin quản sự kiện, địa điểm và đội."}'::jsonb, '{"en": "An internal app for booking the music studio.", "vi": "Ứng dụng nội bộ để đặt lịch phòng nhạc."}'::jsonb, '{"en": ""}'::jsonb, '[{"title": {"en": "Slots", "vi": "Chỗ"}, "text": {"en": "Leaders reserve a music-studio slot.", "vi": "Trưởng nhóm giữ một chỗ trong phòng nhạc."}}, {"title": {"en": "Events", "vi": "Sự kiện"}, "text": {"en": "Admins manage events, venues, and teams.", "vi": "Admin quản sự kiện, địa điểm và đội."}}, {"title": {"en": "Calendar", "vi": "Lịch"}, "text": {"en": "A booking can be added to Google Calendar from a template link, with no server sync.", "vi": "Một lịch có thể mở trên Google Calendar từ link mẫu, không đồng bộ máy chủ."}}]'::jsonb, ARRAY['Next.js', 'TypeScript']::text[], '{"store": null, "site": null, "source": null, "video": null}'::jsonb, '{"downloads": {"mode": "live", "sources": []}}'::jsonb, false, true, 13);

INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.headline', '{"en": "William", "vi": "William"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.subtitle', '{"en": "Game Engineer", "vi": "Game Engineer"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.hint', '{"en": "Draw a circle · or hold", "vi": "Vẽ một vòng · hoặc giữ"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.hold-button', '{"en": "Hold to start", "vi": "Giữ để vào"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.hold-label', '{"en": "hold to start", "vi": "giữ để bắt đầu"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.idle-tip', '{"en": "Draw a circle around the ring, or hold the button below.", "vi": "Vẽ một vòng quanh cái vòng kia, hoặc giữ nút bên dưới."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.keys-line', '{"en": "space hold", "vi": "space để giữ"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.press-start.loader-unit', '{"en": "loading", "vi": "đang tải"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.headline', '{"en": "I build games", "vi": "Tôi cook game"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.subtitle', '{"en": "and the systems under them", "vi": "và cả những hệ thống bên dưới"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.card-label', '{"en": "About", "vi": "Giới thiệu"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.statement', '{"en": "Game Engineer in Ho Chi Minh City. Also a bit of everything, including some vIbEcOdE.", "vi": "Game Engineer ở TP. Hồ Chí Minh. Cũng làm đủ nghề, có cả tí vIbEcOdE."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.game-label', '{"en": "YRS", "vi": "NĂM"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.beat-1', '{"en": "Game Engineer in Ho Chi Minh City.", "vi": "Game Engineer ở TP. Hồ Chí Minh."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-beat-1', '{"en": "Meet the player.", "vi": "Gặp người chơi."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.beat-2', '{"en": "Also a bit of everything.", "vi": "Cũng làm đủ nghề."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-beat-2', '{"en": "Level means years in the job.", "vi": "Cấp độ là số năm đi làm."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.beat-3', '{"en": "Including some vIbEcOdE.", "vi": "Có cả tí vIbEcOdE."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-beat-3', '{"en": "Stats: games shipped, skills, studio.", "vi": "Chỉ số: game đã ship, kỹ năng, studio."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-beat-4', '{"en": "Top skills orbit as equipment.", "vi": "Kỹ năng chính xoay quanh như trang bị."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-class', '{"en": "Class", "vi": "Lớp"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-base', '{"en": "Base", "vi": "Căn cứ"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-level', '{"en": "LV", "vi": "LV"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-xp', '{"en": "XP", "vi": "XP"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-shipped', '{"en": "Games shipped", "vi": "Game đã ship"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-skills', '{"en": "Skills", "vi": "Kỹ năng"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.player.profile-studio', '{"en": "Studio", "vi": "Studio"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.beat-1', '{"en": "Heroic Defense", "vi": "Heroic Defense"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.beat-2', '{"en": "Mobile tower defense I shipped.", "vi": "Game tower defense mobile mình ship."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.beat-3', '{"en": "Ice Breaking Battle", "vi": "Ice Breaking Battle"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.beat-4', '{"en": "Mobile puzzle-battle I made.", "vi": "Game puzzle-battle mobile mình làm."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.beat-5', '{"en": "Melody Connect: Tile Master", "vi": "Melody Connect: Tile Master"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.beat-6', '{"en": "Newest one I work on.", "vi": "Mới nhất mình đang làm."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.beat-1', '{"en": "A bit of everything.", "vi": "Đủ nghề."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.beat-2', '{"en": "Games, web, tools.", "vi": "Game, web, tool."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.beat-3', '{"en": "Whatever ships.", "vi": "Cái gì ship được là làm."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.beat-4', '{"en": "Plus some vIbEcOdE.", "vi": "Kèm tí vIbEcOdE."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.beat-1', '{"en": "HUTECH · Engineer''s degree", "vi": "HUTECH · Kỹ sư"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.beat-2', '{"en": "Indigames · Game Developer", "vi": "Indigames · Game Developer"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.beat-3', '{"en": "PlayAd · Game Engineer", "vi": "PlayAd · Game Engineer"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.beat-4', '{"en": "Amanotes · Game Engineer", "vi": "Amanotes · Game Engineer"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.headline', '{"en": "Shipped", "vi": "Đã ship"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.subtitle', '{"en": "work that reached people", "vi": "việc tới tay người chơi"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.card-1-title', '{"en": "Heroic Defense", "vi": "Heroic Defense"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.card-1-summary', '{"en": "Mobile tower defense I shipped. Downloads as of now.", "vi": "Game tower defense mobile mình ship. Lượt download hiện tại"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.card-2-title', '{"en": "Ice Breaking Battle", "vi": "Ice Breaking Battle"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.card-2-summary', '{"en": "Mobile puzzle-battle I made. Downloads are a bit wild too.", "vi": "Game puzzle-battle mobile mình làm. Lượt download cũng dị hoi."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.card-3-title', '{"en": "Melody Connect: Tile Master", "vi": "Melody Connect: Tile Master"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.card-3-summary', '{"en": "Match-tile music game at Amanotes. Newest one I work on.", "vi": "Game match-tile nhạc ở Amanotes. Mới nhất mình đang làm."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.eyebrow', '{"en": "Game · Featured · N of 3", "vi": "Game · Featured · N / 3"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.action', '{"en": "Open the project", "vi": "Mở project"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.all-projects', '{"en": "See all projects", "vi": "Xem tất cả project"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.shipped.game-label', '{"en": "SHIPPED", "vi": "ĐÃ RA MẮT"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.game-label', '{"en": "SKILLS", "vi": "KỸ NĂNG"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.headline', '{"en": "Stack", "vi": "Stack"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.subtitle', '{"en": "what I reach for", "vi": "thứ mình hay dùng"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.card-eyebrow', '{"en": "Daily drivers", "vi": "Dùng hằng ngày"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.card-title', '{"en": "A bit of everything", "vi": "Đủ nghề"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.card-text', '{"en": "Games, web, tools. Whatever ships, plus some vIbEcOdE.", "vi": "Game, web, tool. Cái gì ship được là làm, kèm tí vIbEcOdE."}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.stack.chips', '{"en": "Unity · Unreal · C# · TypeScript · React · Supabase · vIbEcOdE", "vi": "Unity · Unreal · C# · TypeScript · React · Supabase · vIbEcOdE"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.game-label', '{"en": "YEAR", "vi": "NĂM"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.headline', '{"en": "Timeline", "vi": "Timeline"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.subtitle', '{"en": "2021 to today", "vi": "2021 tới giờ"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.2025-now', '{"en": "Amanotes · Game Engineer. Music games, from gameplay to editor tools", "vi": "Game nhạc, từ gameplay tới editor tool"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.2024-2025', '{"en": "PlayAd · Game Engineer. Mobile games and level tools", "vi": "Game mobile và tool làm level"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.2022-2024', '{"en": "Indigames · Game Developer. RPG, idle, runner, hypercasual", "vi": "RPG, idle, runner, hypercasual"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.timeline.2018-2023', '{"en": "HUTECH · Engineer''s degree. Information Technology", "vi": "Kỹ sư Công nghệ Thông tin"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.explore.headline', '{"en": "Explore", "vi": "Explore"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.explore.subtitle', '{"en": "everything, in any order", "vi": "ngó gì ngó nấy"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.explore.first-chip', '{"en": "All", "vi": "Tất cả"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.explore.hint', '{"en": "Drag to move · scroll to zoom · tap a pin", "vi": "Kéo để di chuyển · cuộn để phóng to · chạm vào ghim"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.explore.archive-tile', '{"en": "Earlier versions (v1 · v2 · v3)", "vi": "Mấy bản cũ"}'::jsonb);
INSERT INTO public.site_text (key, value) VALUES ('stage.explore.contact-tile', '{"en": "Get in touch", "vi": "Liên hệ"}'::jsonb);

INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('shipped', 'featured', 'project', 'p1000001-0000-4000-8000-000000000001', 1);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('shipped', 'featured', 'project', 'p1000002-0000-4000-8000-000000000002', 2);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('shipped', 'featured', 'project', 'p1000017-0000-4000-8000-000000000017', 3);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000006-0000-4000-8000-000000000001', 1);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000007-0000-4000-8000-000000000001', 2);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000001-0000-4000-8000-000000000001', 3);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000002-0000-4000-8000-000000000001', 4);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000004-0000-4000-8000-000000000001', 5);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000005-0000-4000-8000-000000000001', 6);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000003-0000-4000-8000-000000000001', 7);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000008-0000-4000-8000-000000000001', 8);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000012-0000-4000-8000-000000000001', 9);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000023-0000-4000-8000-000000000001', 10);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000013-0000-4000-8000-000000000001', 11);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('stack', 'coins', 'skill', 'sk000011-0000-4000-8000-000000000001', 12);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('timeline', 'entries', 'experience', 'e1000001-0000-4000-8000-000000000001', 1);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('timeline', 'entries', 'experience', 'e1000002-0000-4000-8000-000000000002', 2);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('timeline', 'entries', 'experience', 'e1000003-0000-4000-8000-000000000003', 3);
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('timeline', 'entries', 'experience', 'e1000004-0000-4000-8000-000000000004', 4);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps1000001-0000-4000-8000-000000000001',
  'p1000001-0000-4000-8000-000000000001',
  'overview',
  '{"en": "Overview", "vi": "Tổng quan"}'::jsonb,
  1
);
INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb1000001-0000-4000-8000-000000000001',
  'ps1000001-0000-4000-8000-000000000001',
  'text',
  NULL,
  '{"en": "Tower defense shipped to Android and iOS with a four-person team.", "vi": "Tower defense ship Android và iOS với team 4 người."}'::jsonb,
  '[]'::jsonb,
  NULL,
  NULL,
  NULL,
  1
);
INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb1000001-0000-4000-8000-000000000002',
  'ps1000001-0000-4000-8000-000000000001',
  'stats',
  NULL,
  NULL,
  '[{"figure": "250K+", "caption": {"en": "Combined store downloads (fallback)", "vi": "Lượt tải cửa hàng (fallback)"}}]'::jsonb,
  NULL,
  NULL,
  NULL,
  2
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps1000002-0000-4000-8000-000000000002',
  'p1000002-0000-4000-8000-000000000002',
  'gameplay',
  '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb,
  1
);
INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb1000002-0000-4000-8000-000000000002',
  'ps1000002-0000-4000-8000-000000000002',
  'text',
  '{"en": "Ice battle", "vi": "Ice battle"}'::jsonb,
  '{"en": "Arcade ice battle built with a designer in three months.", "vi": "Game arcade ice battle làm cùng designer trong 3 tháng."}'::jsonb,
  '[]'::jsonb,
  NULL,
  NULL,
  NULL,
  1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000001-cover', 'p1000001-0000-4000-8000-000000000001', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/heroic-defense/cover.png', NULL, NULL, NULL,
  '{"en": "Heroic Defense cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000001-hero', 'p1000001-0000-4000-8000-000000000001', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/heroic-defense/cover.png', NULL, NULL, NULL,
  '{"en": "Heroic Defense cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000002-cover', 'p1000002-0000-4000-8000-000000000002', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/ice-breaking-battle/cover.png', NULL, NULL, NULL,
  '{"en": "Ice Breaking Battle cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000002-hero', 'p1000002-0000-4000-8000-000000000002', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/ice-breaking-battle/cover.png', NULL, NULL, NULL,
  '{"en": "Ice Breaking Battle cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000003-cover', 'p1000003-0000-4000-8000-000000000003', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/metame-amusement-park/cover.png', NULL, NULL, NULL,
  '{"en": "Metame Amusement Park cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000003-hero', 'p1000003-0000-4000-8000-000000000003', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/metame-amusement-park/cover.png', NULL, NULL, NULL,
  '{"en": "Metame Amusement Park cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000007-cover', 'p1000007-0000-4000-8000-000000000007', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/betakuma/cover.png', NULL, NULL, NULL,
  '{"en": "Betakuma cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000007-hero', 'p1000007-0000-4000-8000-000000000007', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/betakuma/cover.png', NULL, NULL, NULL,
  '{"en": "Betakuma cover", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 1024, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000004-cover', 'p1000004-0000-4000-8000-000000000004', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/cryptoquest.png', NULL, NULL, NULL,
  '{"en": "Turn-based RPG exploration and battles in Crypto Quest.", "vi": "RPG theo lượt: khám phá và chiến đấu trong Crypto Quest."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1024, 896, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000004-hero', 'p1000004-0000-4000-8000-000000000004', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/cryptoquest.png', NULL, NULL, NULL,
  '{"en": "Turn-based RPG exploration and battles in Crypto Quest.", "vi": "RPG theo lượt: khám phá và chiến đấu trong Crypto Quest."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1024, 896, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000004-gameplay', 'p1000004-0000-4000-8000-000000000004', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000004-gameplay-media', 'ps10000004-gameplay', 'media', NULL, NULL, '[]'::jsonb, NULL, NULL, NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000004-vid', 'p1000004-0000-4000-8000-000000000004', 'block', 'pb10000004-gameplay-media', 'video', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/CryptoQuest.mp4', NULL, 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/cryptoquest.png', 'loop',
  '{"en": "Turn-based RPG exploration and battles in Crypto Quest.", "vi": "RPG theo lượt: khám phá và chiến đấu trong Crypto Quest."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1280, 720, 'auto', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000005-cover', 'p1000005-0000-4000-8000-000000000005', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/boombang.png', NULL, NULL, NULL,
  '{"en": "Casual Kantan Game match on the Fire Fire Fire grid.", "vi": "Gameplay casual trên lưới Fire Fire Fire cho Kantan Game."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  815, 412, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000005-hero', 'p1000005-0000-4000-8000-000000000005', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/boombang.png', NULL, NULL, NULL,
  '{"en": "Casual Kantan Game match on the Fire Fire Fire grid.", "vi": "Gameplay casual trên lưới Fire Fire Fire cho Kantan Game."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  815, 412, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000005-gameplay', 'p1000005-0000-4000-8000-000000000005', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000005-gameplay-gal', 'ps10000005-gameplay', 'gallery', NULL, NULL, '[]'::jsonb, NULL, 'row', NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000005-ex1', 'p1000005-0000-4000-8000-000000000005', 'block', 'pb10000005-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/menu_boombang.png', NULL, NULL, NULL,
  '{"en": "Menu screen from the legacy Kantan Game build.", "vi": "Màn hình menu bản Kantan Game cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  815, 409, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000006-cover', 'p1000006-0000-4000-8000-000000000006', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/BatteryManRun.png', NULL, NULL, NULL,
  '{"en": "Runner gameplay with ad reward flows in The Brave.", "vi": "Gameplay runner và thưởng quảng cáo trong The Brave."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1920, 1080, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000006-hero', 'p1000006-0000-4000-8000-000000000006', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/BatteryManRun.png', NULL, NULL, NULL,
  '{"en": "Runner gameplay with ad reward flows in The Brave.", "vi": "Gameplay runner và thưởng quảng cáo trong The Brave."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1920, 1080, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000008-cover', 'p1000008-0000-4000-8000-000000000008', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/mugenhorror.jpeg', NULL, NULL, NULL,
  '{"en": "Explore haunted spaces, solve puzzles, then fight the ghost.", "vi": "Khám phá chỗ ma ám, giải đố, rồi đánh con ma."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 680, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000008-hero', 'p1000008-0000-4000-8000-000000000008', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/mugenhorror.jpeg', NULL, NULL, NULL,
  '{"en": "Explore haunted spaces, solve puzzles, then fight the ghost.", "vi": "Khám phá chỗ ma ám, giải đố, rồi đánh con ma."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 680, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000008-gameplay', 'p1000008-0000-4000-8000-000000000008', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000008-gameplay-media', 'ps10000008-gameplay', 'media', NULL, NULL, '[]'::jsonb, NULL, NULL, NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000008-vid', 'p1000008-0000-4000-8000-000000000008', 'block', 'pb10000008-gameplay-media', 'video', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/mugenhorror.mp4', NULL, 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/mugenhorror.jpeg', 'loop',
  '{"en": "Explore haunted spaces, solve puzzles, then fight the ghost.", "vi": "Khám phá chỗ ma ám, giải đố, rồi đánh con ma."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  720, 1280, 'auto', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000009-cover', 'p1000009-0000-4000-8000-000000000009', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/machingbaccarat.jpg', NULL, NULL, NULL,
  '{"en": "Live baccarat matching for streamers and viewers.", "vi": "Baccarat live cho streamer và người xem chơi chung."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1280, 720, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000009-hero', 'p1000009-0000-4000-8000-000000000009', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/machingbaccarat.jpg', NULL, NULL, NULL,
  '{"en": "Live baccarat matching for streamers and viewers.", "vi": "Baccarat live cho streamer và người xem chơi chung."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1280, 720, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000009-gameplay', 'p1000009-0000-4000-8000-000000000009', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000009-gameplay-media', 'ps10000009-gameplay', 'media', NULL, NULL, '[]'::jsonb, NULL, NULL, NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000009-vid', 'p1000009-0000-4000-8000-000000000009', 'block', 'pb10000009-gameplay-media', 'video', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/machingbaccarat.mp4', NULL, 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/machingbaccarat.jpg', 'loop',
  '{"en": "Live baccarat matching for streamers and viewers.", "vi": "Baccarat live cho streamer và người xem chơi chung."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1920, 1080, 'auto', 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000009-gameplay-gal', 'ps10000009-gameplay', 'gallery', NULL, NULL, '[]'::jsonb, NULL, 'row', NULL, 2
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000009-ex1', 'p1000009-0000-4000-8000-000000000009', 'block', 'pb10000009-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/play.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  990, 560, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000010-cover', 'p1000010-0000-4000-8000-000000000010', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/pinoracing.jpg', NULL, NULL, NULL,
  '{"en": "WebGL ice-cream carton racing for the Morinaga Pino campaign.", "vi": "Đua WebGL trên thùng kem chiến dịch Pino Morinaga."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 675, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000010-hero', 'p1000010-0000-4000-8000-000000000010', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/pinoracing.jpg', NULL, NULL, NULL,
  '{"en": "WebGL ice-cream carton racing for the Morinaga Pino campaign.", "vi": "Đua WebGL trên thùng kem chiến dịch Pino Morinaga."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 675, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000010-gameplay', 'p1000010-0000-4000-8000-000000000010', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000010-gameplay-media', 'ps10000010-gameplay', 'media', NULL, NULL, '[]'::jsonb, NULL, NULL, NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000010-vid', 'p1000010-0000-4000-8000-000000000010', 'block', 'pb10000010-gameplay-media', 'video', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/pinoracing.mp4', NULL, 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/videos/pinoracing.jpg', 'loop',
  '{"en": "WebGL ice-cream carton racing for the Morinaga Pino campaign.", "vi": "Đua WebGL trên thùng kem chiến dịch Pino Morinaga."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1280, 720, 'auto', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000011-cover', 'p1000011-0000-4000-8000-000000000011', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/animal_huting.png', NULL, NULL, NULL,
  '{"en": "Team fishing hunt mini-game built with classmates.", "vi": "Mini-game bắn cá làm chung với bạn học."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1919, 950, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000011-hero', 'p1000011-0000-4000-8000-000000000011', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/animal_huting.png', NULL, NULL, NULL,
  '{"en": "Team fishing hunt mini-game built with classmates.", "vi": "Mini-game bắn cá làm chung với bạn học."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1919, 950, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000012-cover', 'p1000012-0000-4000-8000-000000000012', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/ToiletTapTap.png', NULL, NULL, NULL,
  '{"en": "Fly through toilet-paper rolls without hitting obstacles.", "vi": "Bay qua cuộn giấy vệ sinh, tránh chướng ngại."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  365, 599, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000012-hero', 'p1000012-0000-4000-8000-000000000012', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/ToiletTapTap.png', NULL, NULL, NULL,
  '{"en": "Fly through toilet-paper rolls without hitting obstacles.", "vi": "Bay qua cuộn giấy vệ sinh, tránh chướng ngại."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  365, 599, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000013-cover', 'p1000013-0000-4000-8000-000000000013', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/DoggyMovement.png', NULL, NULL, NULL,
  '{"en": "Character movement study with a dog avatar.", "vi": "Bài tập di chuyển nhân vật chó."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  960, 600, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000013-hero', 'p1000013-0000-4000-8000-000000000013', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/DoggyMovement.png', NULL, NULL, NULL,
  '{"en": "Character movement study with a dog avatar.", "vi": "Bài tập di chuyển nhân vật chó."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  960, 600, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000014-cover', 'p1000014-0000-4000-8000-000000000014', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/Homewithgrandma.png', NULL, NULL, NULL,
  '{"en": "Staying home with grandma during the COVID-19 lockdown.", "vi": "Ở nhà cùng bà trong mùa COVID."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  992, 557, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000014-hero', 'p1000014-0000-4000-8000-000000000014', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/Homewithgrandma.png', NULL, NULL, NULL,
  '{"en": "Staying home with grandma during the COVID-19 lockdown.", "vi": "Ở nhà cùng bà trong mùa COVID."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  992, 557, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000014-gameplay', 'p1000014-0000-4000-8000-000000000014', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000014-gameplay-gal', 'ps10000014-gameplay', 'gallery', NULL, NULL, '[]'::jsonb, NULL, 'row', NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000014-ex1', 'p1000014-0000-4000-8000-000000000014', 'block', 'pb10000014-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/HWG.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  504, 245, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000014-ex2', 'p1000014-0000-4000-8000-000000000014', 'block', 'pb10000014-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/BG_HWG.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  992, 557, 'still', 2
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000015-cover', 'p1000015-0000-4000-8000-000000000015', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/ffats/logo.png', NULL, NULL, NULL,
  '{"en": "Android food delivery roles for clients, restaurants, and shippers.", "vi": "App giao đồ ăn cho khách, quán và shipper."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 1200, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000015-hero', 'p1000015-0000-4000-8000-000000000015', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/ffats/logo.png', NULL, NULL, NULL,
  '{"en": "Android food delivery roles for clients, restaurants, and shippers.", "vi": "App giao đồ ăn cho khách, quán và shipper."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 1200, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000015-gameplay', 'p1000015-0000-4000-8000-000000000015', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000015-gameplay-gal', 'ps10000015-gameplay', 'gallery', NULL, NULL, '[]'::jsonb, NULL, 'row', NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000015-ex1', 'p1000015-0000-4000-8000-000000000015', 'block', 'pb10000015-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/ffats/client.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  355, 733, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000015-ex2', 'p1000015-0000-4000-8000-000000000015', 'block', 'pb10000015-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/ffats/server.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  371, 682, 'still', 2
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000015-ex3', 'p1000015-0000-4000-8000-000000000015', 'block', 'pb10000015-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/ffats/shipper.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  328, 605, 'still', 3
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000015-ex4', 'p1000015-0000-4000-8000-000000000015', 'block', 'pb10000015-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/ffats/home.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  720, 1560, 'still', 4
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000015-ex5', 'p1000015-0000-4000-8000-000000000015', 'block', 'pb10000015-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/ffats/map.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  720, 1560, 'still', 5
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000016-cover', 'p1000016-0000-4000-8000-000000000016', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/icon_application.png', NULL, NULL, NULL,
  '{"en": "Group workout scheduling screens by muscle group.", "vi": "Màn hình lên lịch tập nhóm theo nhóm cơ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 1200, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000016-hero', 'p1000016-0000-4000-8000-000000000016', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/icon_application.png', NULL, NULL, NULL,
  '{"en": "Group workout scheduling screens by muscle group.", "vi": "Màn hình lên lịch tập nhóm theo nhóm cơ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  1200, 1200, 'still', 1
);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps10000016-gameplay', 'p1000016-0000-4000-8000-000000000016', 'gameplay', '{"en": "Gameplay", "vi": "Gameplay"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb10000016-gameplay-gal', 'ps10000016-gameplay', 'gallery', NULL, NULL, '[]'::jsonb, NULL, 'row', NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000016-ex1', 'p1000016-0000-4000-8000-000000000016', 'block', 'pb10000016-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/fn_home.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  185, 328, 'still', 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES (
  'pm10000016-ex2', 'p1000016-0000-4000-8000-000000000016', 'block', 'pb10000016-gameplay-gal', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/application/fn_recent.png', NULL, NULL, NULL,
  '{"en": "Additional gameplay still from the legacy portfolio.", "vi": "Ảnh gameplay từ portfolio cũ."}'::jsonb,
  '{"en": "", "vi": ""}'::jsonb,
  185, 328, 'still', 2
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES
  ('pm1000018-cover', 'p1000018-0000-4000-8000-000000000018', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/dopameme.jpg', NULL, NULL, NULL, '{"en": "Dopameme store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 719, 'still', 1),
  ('pm1000018-hero', 'p1000018-0000-4000-8000-000000000018', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/dopameme.jpg', NULL, NULL, NULL, '{"en": "Dopameme store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 719, 'still', 1),
  ('pm1000019-cover', 'p1000019-0000-4000-8000-000000000019', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/jewel-sort.jpg', NULL, NULL, NULL, '{"en": "Jewel Sort store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 720, 'still', 1),
  ('pm1000019-hero', 'p1000019-0000-4000-8000-000000000019', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/jewel-sort.jpg', NULL, NULL, NULL, '{"en": "Jewel Sort store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 720, 'still', 1),
  ('pm1000020-cover', 'p1000020-0000-4000-8000-000000000020', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/decor-room.jpg', NULL, NULL, NULL, '{"en": "Decor Room store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 714, 'still', 1),
  ('pm1000020-hero', 'p1000020-0000-4000-8000-000000000020', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/decor-room.jpg', NULL, NULL, NULL, '{"en": "Decor Room store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 714, 'still', 1),
  ('pm1000021-cover', 'p1000021-0000-4000-8000-000000000021', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/tap-music.jpg', NULL, NULL, NULL, '{"en": "Tap Music store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1),
  ('pm1000021-hero', 'p1000021-0000-4000-8000-000000000021', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/tap-music.jpg', NULL, NULL, NULL, '{"en": "Tap Music store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1),
  ('pm1000022-cover', 'p1000022-0000-4000-8000-000000000022', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/word-music.jpg', NULL, NULL, NULL, '{"en": "Word Music store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1),
  ('pm1000022-hero', 'p1000022-0000-4000-8000-000000000022', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/word-music.jpg', NULL, NULL, NULL, '{"en": "Word Music store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1),
  ('pm1000023-cover', 'p1000023-0000-4000-8000-000000000023', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/cat-band.jpg', NULL, NULL, NULL, '{"en": "Cat Band store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1),
  ('pm1000023-hero', 'p1000023-0000-4000-8000-000000000023', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/cat-band.jpg', NULL, NULL, NULL, '{"en": "Cat Band store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1),
  ('pm1000024-cover', 'p1000024-0000-4000-8000-000000000024', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/singing-cats.jpg', NULL, NULL, NULL, '{"en": "The Singing Cats store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1),
  ('pm1000024-hero', 'p1000024-0000-4000-8000-000000000024', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/singing-cats.jpg', NULL, NULL, NULL, '{"en": "The Singing Cats store banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1280, 853, 'still', 1);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES
  ('pm1000017-cover', 'p1000017-0000-4000-8000-000000000017', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/melody-connect.jpg', NULL, NULL, NULL, '{"en": "Melody Connect: Tile Master cover", "vi": "Ảnh bìa Melody Connect: Tile Master"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 576, 'still', 1),
  ('pm1000017-hero', 'p1000017-0000-4000-8000-000000000017', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/melody-connect.jpg', NULL, NULL, NULL, '{"en": "Melody Connect: Tile Master cover", "vi": "Ảnh bìa Melody Connect: Tile Master"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1024, 576, 'still', 1),
  ('pm1000025-cover', 'p1000025-0000-4000-8000-000000000025', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/amakara.jpg', NULL, NULL, NULL, '{"en": "AmaKara stage lobby on the TV", "vi": "Sảnh sân khấu AmaKara trên TV"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1920, 1080, 'still', 1),
  ('pm1000025-hero', 'p1000025-0000-4000-8000-000000000025', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/images/game/amakara.jpg', NULL, NULL, NULL, '{"en": "AmaKara stage lobby on the TV", "vi": "Sảnh sân khấu AmaKara trên TV"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1920, 1080, 'still', 1),
  ('pm1000026-cover', 'p1000026-0000-4000-8000-000000000026', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/cover.jpg', NULL, NULL, NULL, '{"en": "FairPay banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1200, 630, 'still', 1),
  ('pm1000026-hero', 'p1000026-0000-4000-8000-000000000026', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/cover.jpg', NULL, NULL, NULL, '{"en": "FairPay banner", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1200, 630, 'still', 1),
  ('pm1000029-cover', 'p1000029-0000-4000-8000-000000000029', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/music-night/cover.jpg', NULL, NULL, NULL, '{"en": "Amanotes Music Night 2026 key visual", "vi": "Ảnh chính Amanotes Music Night 2026"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1920, 1080, 'still', 1),
  ('pm1000029-hero', 'p1000029-0000-4000-8000-000000000029', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/music-night/cover.jpg', NULL, NULL, NULL, '{"en": "Amanotes Music Night 2026 key visual", "vi": "Ảnh chính Amanotes Music Night 2026"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1920, 1080, 'still', 1),
  ('pm1000027-cover', 'p1000027-0000-4000-8000-000000000027', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/team-building-2025/cover.jpg', NULL, NULL, NULL, '{"en": "The 2025 team event at the pool", "vi": "Đợt team building 2025 ở hồ bơi"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1920, 1080, 'still', 1),
  ('pm1000027-hero', 'p1000027-0000-4000-8000-000000000027', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/team-building-2025/cover.jpg', NULL, NULL, NULL, '{"en": "The 2025 team event at the pool", "vi": "Đợt team building 2025 ở hồ bơi"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1920, 1080, 'still', 1),
  ('pm1000028-cover', 'p1000028-0000-4000-8000-000000000028', 'cover', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/decor-room-assets/cover.jpg', NULL, NULL, NULL, '{"en": "A Decor Room assembled from the asset template", "vi": "Một phòng Decor Room ghép từ bộ asset"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1400, 1475, 'still', 1),
  ('pm1000028-hero', 'p1000028-0000-4000-8000-000000000028', 'hero', NULL, 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/decor-room-assets/cover.jpg', NULL, NULL, NULL, '{"en": "A Decor Room assembled from the asset template", "vi": "Một phòng Decor Room ghép từ bộ asset"}'::jsonb, '{"en": "", "vi": ""}'::jsonb, 1400, 1475, 'still', 1);

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES (
  'ps1000026-screens', 'p1000026-0000-4000-8000-000000000026', 'screens', '{"en": "Screens", "vi": "Màn hình"}'::jsonb, 1
);

INSERT INTO public.project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort) VALUES (
  'pb1000026-gallery', 'ps1000026-screens', 'gallery', NULL, NULL, '[]'::jsonb, NULL, 'row', NULL, 1
);

INSERT INTO public.project_media (
  id, project_id, slot, block_id, kind, path, url, poster_path, playback, alt, caption, width, height, speed, sort
) VALUES
  ('pm1000026-s01', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/01-dashboard-balances.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: dashboard balances", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 1),
  ('pm1000026-s02', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/02-dashboard-recent-activity.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: dashboard recent activity", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 2),
  ('pm1000026-s03', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/03-dashboard-history-transactions.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: dashboard history transactions", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 3),
  ('pm1000026-s04', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/04-dashboard-history-people.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: dashboard history people", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 4),
  ('pm1000026-s05', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/05-connections-groups.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: connections groups", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 5),
  ('pm1000026-s06', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/06-connections-friends.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: connections friends", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 6),
  ('pm1000026-s07', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/07-group-activity.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: group activity", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 7),
  ('pm1000026-s08', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/08-group-balances.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: group balances", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 8),
  ('pm1000026-s09', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/09-group-members.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: group members", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 9),
  ('pm1000026-s10', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/10-group-recurring.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: group recurring", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 10),
  ('pm1000026-s11', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/11-friend-detail-activity.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: friend detail activity", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 11),
  ('pm1000026-s12', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/12-friend-detail-balances.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: friend detail balances", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 12),
  ('pm1000026-s13', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/13-debt-breakdown.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: debt breakdown", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 13),
  ('pm1000026-s14', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/14-expense-detail.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: expense detail", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 14),
  ('pm1000026-s15', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/15-payment-detail.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: payment detail", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 15),
  ('pm1000026-s16', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/16-expenses-create.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: expenses create", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 16),
  ('pm1000026-s17', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/17-balances-charts-insights.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: balances charts insights", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 17),
  ('pm1000026-s18', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/18-balances-breakdown.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: balances breakdown", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 18),
  ('pm1000026-s19', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/19-balances-you-owe.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: balances you owe", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 19),
  ('pm1000026-s20', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/20-balances-owed-to-you.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: balances owed to you", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 20),
  ('pm1000026-s21', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/21-balances-top-spenders.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: balances top spenders", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 21),
  ('pm1000026-s22', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/22-recurring.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: recurring", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 22),
  ('pm1000026-s23', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/23-profile-overview.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: profile overview", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 23),
  ('pm1000026-s24', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/24-profile-balances.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: profile balances", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 24),
  ('pm1000026-s25', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/25-profile-groups.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: profile groups", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 25),
  ('pm1000026-s26', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/26-profile-friends.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: profile friends", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 26),
  ('pm1000026-s27', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/27-settings-display.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings display", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 27),
  ('pm1000026-s28', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/28-settings-notifications.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings notifications", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 28),
  ('pm1000026-s29', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/29-settings-privacy.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings privacy", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 29),
  ('pm1000026-s30', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/30-settings-bank.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings bank", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 30),
  ('pm1000026-s31', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/31-settings-momo.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings momo", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 31),
  ('pm1000026-s32', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/32-settings-sepay.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings sepay", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 32),
  ('pm1000026-s33', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/33-settings-pay2s.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings pay2s", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 33),
  ('pm1000026-s34', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/34-settings-donation.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: settings donation", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 34),
  ('pm1000026-s35', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/35-admin-overview.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin overview", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 35),
  ('pm1000026-s36', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/36-admin-overview-registrations.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin overview registrations", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 36),
  ('pm1000026-s37', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/37-admin-overview-categories.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin overview categories", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 37),
  ('pm1000026-s38', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/38-admin-people-users.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin people users", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 38),
  ('pm1000026-s39', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/39-admin-people-groups.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin people groups", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 39),
  ('pm1000026-s40', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/40-admin-people-friendships.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin people friendships", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 40),
  ('pm1000026-s41', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/41-admin-people-invite.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin people invite", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 41),
  ('pm1000026-s42', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/42-admin-transactions-expenses.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin transactions expenses", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 42),
  ('pm1000026-s43', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/43-admin-transactions-payments.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin transactions payments", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 43),
  ('pm1000026-s44', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/44-admin-transactions-notifications.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin transactions notifications", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 44),
  ('pm1000026-s45', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/45-admin-reactions.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin reactions", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 45),
  ('pm1000026-s46', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/46-admin-devtool-audit-logs.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin devtool audit logs", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 46),
  ('pm1000026-s47', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/47-admin-devtool-agent-ops.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin devtool agent ops", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 47),
  ('pm1000026-s48', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/48-admin-devtool-moderation.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin devtool moderation", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 48),
  ('pm1000026-s49', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/49-admin-devtool-email.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin devtool email", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 49),
  ('pm1000026-s50', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/50-admin-devtool-email-templates.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin devtool email templates", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 50),
  ('pm1000026-s51', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/51-admin-devtool-utm.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin devtool utm", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 51),
  ('pm1000026-s52', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/52-admin-devtool-og-preview.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin devtool og preview", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 52),
  ('pm1000026-s53', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/53-admin-marketing-growth.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin marketing growth", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 53),
  ('pm1000026-s54', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/54-admin-marketing-retention.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin marketing retention", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 54),
  ('pm1000026-s55', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/55-admin-marketing-emails.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin marketing emails", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 55),
  ('pm1000026-s56', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/56-admin-marketing-experiments.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin marketing experiments", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 56),
  ('pm1000026-s57', 'p1000026-0000-4000-8000-000000000026', 'block', 'pb1000026-gallery', 'image', 'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/fair-pay/57-admin-user-journey.png', NULL, NULL, NULL,
  '{"en": "FairPay screen: admin user journey", "vi": ""}'::jsonb, '{"en": "", "vi": ""}'::jsonb,
  1440, 900, 'still', 57);

INSERT INTO public.explore_map (id, zones, roads, props, model_path, published, updated_at)
VALUES (
  'main',
  '[
    {"id": "meadow", "label": {"en": "Meadow", "vi": "Đồng cỏ"}, "color": "#e8f4e0", "polygon": [[0.08, 0.08], [0.52, 0.08], [0.52, 0.48], [0.08, 0.48]]},
    {"id": "village", "label": {"en": "Village", "vi": "Làng"}, "color": "#f5e6c8", "polygon": [[0.56, 0.08], [0.92, 0.08], [0.92, 0.52], [0.56, 0.52]]},
    {"id": "lake", "label": {"en": "Lake", "vi": "Hồ"}, "color": "#c8e0f5", "polygon": [[0.08, 0.56], [0.48, 0.56], [0.48, 0.92], [0.08, 0.92]]},
    {"id": "hills", "label": {"en": "Hills", "vi": "Đồi"}, "color": "#ddd8c8", "polygon": [[0.56, 0.56], [0.92, 0.56], [0.92, 0.92], [0.56, 0.92]]}
  ]'::jsonb,
  '[[[0.12, 0.5], [0.5, 0.5], [0.88, 0.5]], [[0.5, 0.12], [0.5, 0.88]]]'::jsonb,
  '[
    {"kind": "tree", "u": 0.2, "v": 0.22, "scale": 1},
    {"kind": "tree", "u": 0.35, "v": 0.38, "scale": 0.9},
    {"kind": "house", "u": 0.72, "v": 0.28, "scale": 1},
    {"kind": "rock", "u": 0.78, "v": 0.72, "scale": 1.1},
    {"kind": "water", "u": 0.25, "v": 0.72, "scale": 1},
    {"kind": "tree", "u": 0.82, "v": 0.82, "scale": 0.85}
  ]'::jsonb,
  NULL,
  true,
  now()
);

INSERT INTO public.explore_map_pins (project_id, u, v, zone_id)
SELECT
  p.id,
  GREATEST(
    0.12::real,
    LEAST(
      0.88::real,
      (0.5 + 0.35 * cos((row_number() OVER (ORDER BY p.sort, p.id))::double precision * 2.399963229728653))::real
    )
  ),
  GREATEST(
    0.12::real,
    LEAST(
      0.88::real,
      (0.5 + 0.35 * sin((row_number() OVER (ORDER BY p.sort, p.id))::double precision * 2.399963229728653))::real
    )
  ),
  NULL::text
FROM public.project AS p;

COMMIT;
