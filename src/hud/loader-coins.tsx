import { coinsShown } from './gate-meter';

const coin = `${import.meta.env.BASE_URL}art/dontlookup/coin.png`;

export function LoaderCoins({ percent }: { percent: number }) {
  const shown = coinsShown(percent);
  return (
    <div className="loader__coins">
      {Array.from({ length: 5 }, (_, i) => (
        <img key={i} src={coin} alt="" data-on={i < shown ? '' : undefined} />
      ))}
    </div>
  );
}
