import { createServerFn } from "@tanstack/react-start";
import { env } from "@/lib/env.server";
import { floatBrief, floatSystem, readModel, type Room } from "@/lib/float/model";
import type { AgentAction } from "@/lib/float/parse";

export interface AskInput extends Room {
  text: string;
}

export type AskResult = { ok: true; say: string; action?: AgentAction } | { ok: false };

function modelEnv(): { base: string; key: string; model: string } | null {
  const key = env("FLOAT_MODEL_API_KEY") ?? env("XAI_API_KEY") ?? env("OPENAI_API_KEY");
  if (!key) return null;
  const base = (env("FLOAT_MODEL_BASE_URL") ?? env("OPENAI_BASE_URL") ?? "https://api.x.ai/v1").replace(/\/$/, "");
  const model = env("FLOAT_MODEL") ?? "grok-3-mini";
  return { base, key, model };
}

export const askFloat = createServerFn({ method: "POST" })
  .validator((input: AskInput): AskInput => input)
  .handler(async ({ data }): Promise<AskResult> => {
    const setup = modelEnv();
    const text = data.text.trim().slice(0, 500);
    if (!setup || !text) return { ok: false };
    const room: Room = {
      name: data.name.slice(0, 40) || "there",
      free: Number.isFinite(data.free) ? Math.max(0, data.free) : 0,
      perTx: data.perTx,
      remaining: data.remaining,
      agent: data.agent,
    };
    try {
      const response = await fetch(`${setup.base}/chat/completions`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${setup.key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: setup.model,
          temperature: 0,
          max_tokens: 220,
          messages: [
            { role: "system", content: floatSystem() },
            { role: "user", content: floatBrief(text, room) },
          ],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) return { ok: false };
      const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
      const content = payload.choices?.[0]?.message?.content;
      if (!content) return { ok: false };
      const read = readModel(content, room);
      if (!read) return { ok: false };
      return { ok: true, say: read.say, action: read.action };
    } catch {
      return { ok: false };
    }
  });
