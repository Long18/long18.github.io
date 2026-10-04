/** Canonical Storage keys under `portfolio/v4/` (kebab-case slug folders). */
export const STORAGE_ROOT = 'portfolio/v4';

const LOCAL = [
  ['site', 'avatar.png', 'images/avatar.png'],
  ['site', 'loading.gif', 'images/gif.gif'],
  ['crypto-quest', 'cover.png', 'images/game/cryptoquest.png'],
  ['crypto-quest', 'gameplay-trailer.mp4', 'videos/CryptoQuest.mp4', { maxBytes: 49_000_000 }],
  ['fire-fire-fire', 'cover.png', 'images/game/boombang.png'],
  ['fire-fire-fire', 'gallery-01.png', 'images/game/menu_boombang.png'],
  ['the-brave', 'cover.png', 'images/game/BatteryManRun.png'],
  ['mugen-horror', 'cover.jpeg', 'images/game/mugenhorror.jpeg'],
  ['mugen-horror', 'gameplay-trailer.mp4', 'videos/mugenhorror.mp4'],
  ['matching-casino', 'cover.jpg', 'videos/machingbaccarat.jpg'],
  ['matching-casino', 'gameplay-trailer.mp4', 'videos/machingbaccarat.mp4'],
  ['matching-casino', 'gallery-01.png', 'images/game/play.png'],
  ['pino-racing', 'cover.jpg', 'videos/pinoracing.jpg'],
  ['pino-racing', 'gameplay-trailer.mp4', 'videos/pinoracing.mp4'],
  ['hunting-animal', 'cover.png', 'images/game/animal_huting.png'],
  ['toilet-tap-tap', 'cover.png', 'images/game/ToiletTapTap.png'],
  ['doggy-movement', 'cover.png', 'images/game/DoggyMovement.png'],
  ['home-with-grandma', 'cover.png', 'images/game/Homewithgrandma.png'],
  ['home-with-grandma', 'gallery-01.png', 'images/game/HWG.png'],
  ['home-with-grandma', 'gallery-02.png', 'images/game/BG_HWG.png'],
  ['ffats', 'cover.png', 'images/application/ffats/logo.png'],
  ['ffats', 'gallery-01.png', 'images/application/ffats/client.png'],
  ['ffats', 'gallery-02.png', 'images/application/ffats/server.png'],
  ['ffats', 'gallery-03.png', 'images/application/ffats/shipper.png'],
  ['ffats', 'gallery-04.png', 'images/application/ffats/home.png'],
  ['ffats', 'gallery-05.png', 'images/application/ffats/map.png'],
  ['fitness-scheduler', 'cover.png', 'images/application/icon_application.png'],
  ['fitness-scheduler', 'gallery-01.png', 'images/application/fn_home.png'],
  ['fitness-scheduler', 'gallery-02.png', 'images/application/fn_recent.png'],
];

export const localAssets = LOCAL.map(([slug, file, rel, opts]) => ({
  slug,
  file,
  storageKey: `${STORAGE_ROOT}/${slug}/${file}`,
  source: { type: 'local', rel: `assets/${rel}` },
  legacyPath: `/assets/${rel}`,
  opts: opts ?? {},
}));

export const legacyProjectIdToSlug = {
  heroicDefense: 'heroic-defense',
  iceBreakingBattle: 'ice-breaking-battle',
  metameAmusementPark: 'metame-amusement-park',
  cryptoquest: 'crypto-quest',
  fireFireFire: 'fire-fire-fire',
  rpgRun: 'the-brave',
  betakuma: 'betakuma',
  mugenHorror: 'mugen-horror',
  matchingCasino: 'matching-casino',
  pinoRacing: 'pino-racing',
  hutingAnimal: 'hunting-animal',
  toiletTapTap: 'toilet-tap-tap',
  doggyMovement: 'doggy-movement',
  homeWithGrandma: 'home-with-grandma',
  ffats: 'ffats',
  fitnessCare: 'fitness-scheduler',
};

export const projectIdBySlug = {
  'heroic-defense': 'p1000001-0000-4000-8000-000000000001',
  'ice-breaking-battle': 'p1000002-0000-4000-8000-000000000002',
  'metame-amusement-park': 'p1000003-0000-4000-8000-000000000003',
  betakuma: 'p1000007-0000-4000-8000-000000000007',
};