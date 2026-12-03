export function noticeRole(type) {
  return type === 'error' ? 'alert' : 'status';
}

export function noticeLive(type) {
  return type === 'error' ? 'assertive' : 'polite';
}

export default function NoticeContent({ feedback }) {
  return (
    <>
      {feedback.message}
      {feedback.link && (
        <>
          {' '}
          <a className="cms-notice-link" href={feedback.link.href} target="_blank" rel="noreferrer">
            {feedback.link.label}
          </a>
        </>
      )}
    </>
  );
}
