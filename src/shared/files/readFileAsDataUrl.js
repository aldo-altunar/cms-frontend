export const MAX_IMAGE_BYTES = 1 * 1024 * 1024;

export function readFileAsDataUrl(file, onLoad, onError = () => {}) {
  const reader = new FileReader();
  reader.onload = () => onLoad(String(reader.result || ''));
  reader.onerror = () => onError(reader.error);
  reader.readAsDataURL(file);
}

export function takeSelectedFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  return file;
}
