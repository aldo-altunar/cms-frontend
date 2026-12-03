import NoticeContent, { noticeLive, noticeRole } from './NoticeContent';

export function ActionStatus({ feedback, hint }) {
  const type = feedback.message ? feedback.type : hint?.type || '';
  return (
    <p className={`cms-action-status ${type}`} role={noticeRole(type)} aria-live={noticeLive(type)}>
      {feedback.message ? <NoticeContent feedback={feedback} /> : <NoticeContent feedback={hint || { message: '' }} />}
    </p>
  );
}

export default function CmsActionBar({ label, feedback, hint, busy = false, children }) {
  return (
    <div className="cms-action-bar" aria-label={label} aria-busy={busy}>
      <ActionStatus feedback={feedback} hint={hint} />
      <div className="cms-action-buttons">{children}</div>
    </div>
  );
}
