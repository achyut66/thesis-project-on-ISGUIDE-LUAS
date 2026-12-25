// Per-process budget. Use a shared gateway when scaling beyond one instance.
const windows = new Map<string, { count: number; until: number }>();

export function limitAI(request: Request) {
  if (Number(request.headers.get("content-length")) > 256000) {
    return Response.json({ error: "Request too large" }, { status: 413 });
  }
  const now = Date.now();
  const header = process.env.TRUSTED_CLIENT_IP_HEADER;
  const client = header && request.headers.get(header);
  for (const [key, entry] of windows) {
    if (entry.until <= now) windows.delete(key);
  }
  for (const key of client ? ["global", "client:" + client] : ["global"]) {
    const entry = windows.get(key) ?? { count: 0, until: now + 60000 };
    if (++entry.count > (key === "global" ? 90 : 15)) {
      return Response.json(
        { error: "Please wait before retrying." },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((entry.until - now) / 1000)),
          },
        },
      );
    }
    windows.set(key, entry);
  }
}

// Also bound chunked requests, which may omit Content-Length.
export async function readAIRequest(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let bytes = 0;
  let text = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 256000) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const body = JSON.parse(text + decoder.decode());
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

// Keep slots until the Ollama body is consumed, including streaming responses.
let active = 0;
export function acquireSlot() {
  if (active >= 4) return null;
  active++;
  let released = false;
  return () => {
    if (!released) active--;
    released = true;
  };
}
