import { adminText } from './admin-text';

type AdminReadPageProps = {
  title: string;
  body: string;
};

/** A section that the prototype shows and that does not edit content in this pass. */
export function AdminReadPage({ title, body }: AdminReadPageProps) {
  return (
    <header className="adm-top">
      <div>
        <h1>{title}</h1>
        <p>{body}</p>
      </div>
    </header>
  );
}

export function InsightsPage() {
  return <AdminReadPage title={adminText.sections.insights} body={adminText.insightsBody} />;
}

export function GameDesignPage() {
  return <AdminReadPage title={adminText.sections.gameDesign} body={adminText.gameDesignBody} />;
}
