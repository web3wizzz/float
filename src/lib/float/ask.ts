import { createServerFn } from "@tanstack/react-start";
import type { AskInput, AskResult } from "@/lib/float/model";

export type { AskInput, AskResult } from "@/lib/float/model";

export const askFloat = createServerFn({ method: "POST" })
  .validator((input: AskInput): AskInput => input)
  .handler(async ({ data }): Promise<AskResult> => {
    const { runFloatModel } = await import("./model.server.ts");
    return runFloatModel(data);
  });
