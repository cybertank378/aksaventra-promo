import { resolve } from "node:path";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, {
  alias: {
    "@": resolve(process.cwd(), "src"),
  },
});

await jiti.import("./seed.ts");
