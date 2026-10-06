import type { StageView } from './stage-view-model';

function HeadlineText({ text }: { text: string }) {
  const match = text.match(/^(.*?)(\bgames?\b)(.*)$/i);
  if (!match) return text;
  return (
    <>
      {match[1]}
      <em>{match[2]}</em>
      {match[3]}
    </>
  );
}

export function StageHeadline({ view }: { view: StageView }) {
  return (
    <h1 className="scene__headline" data-anchor="top-left">
      <HeadlineText text={view.headline} />
      {view.subtitle ? <small>{view.subtitle}</small> : null}
    </h1>
  );
}
