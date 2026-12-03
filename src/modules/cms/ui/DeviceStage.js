export default function DeviceStage({ mode, children }) {
  return (
    <div className={`preview-device-stage mode-${mode}`}>
      <div className="preview-device-screen">{children}</div>
    </div>
  );
}
