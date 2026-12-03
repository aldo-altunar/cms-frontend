import NoticeContent, { noticeLive, noticeRole } from './NoticeContent';

export default function FeedbackBanner({ feedback }) {
  if (!feedback.message) return null;
  return (
    <div className={`feedback-banner ${feedback.type}`} role={noticeRole(feedback.type)} aria-live={noticeLive(feedback.type)}>
      <NoticeContent feedback={feedback} />
    </div>
  );
}
