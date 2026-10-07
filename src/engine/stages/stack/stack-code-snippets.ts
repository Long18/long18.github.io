export const STACK_CODE_SNIPPETS: readonly string[][] = [
  ['void Ship(Game game) {', '  foreach (var bug in game.bugs)', '    bug.Fix();', '  store.Submit(game.build);', '}'],
  ['const run = async () => {', '  const tiles = await load();', '  tiles.forEach(place);', '  return score(tiles);', '};'],
  ['if (player.energy > 0) {', '  level.Start();', '} else {', '  ads.ShowReward();', '}'],
  ['for (int i = 0; i < n; i++)', '  notes[i].Spawn(beat * i);', 'audio.Play(track);', 'combo = Mathf.Max(1, combo);'],
  ['export function tween(a, b, t) {', '  return a + (b - a) * ease(t);', '}', 'const ease = (t) => t * t * (3 - 2 * t);'],
  ['[CreateAssetMenu]', 'class LevelData : ScriptableObject {', '  public int moves;', '  public Tile[] board;', '}'],
];