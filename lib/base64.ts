const CHUNK_SIZE = 0x8000;

// Yjs updates are binary; Realtime messages and Server Action arguments need plain strings.
export function toBase64(bytes: Uint8Array) {
  if (bytes.length <= CHUNK_SIZE) {
    return btoa(String.fromCharCode(...bytes));
  }
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + CHUNK_SIZE)));
  }
  return btoa(chunks.join(""));
}

export function fromBase64(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
