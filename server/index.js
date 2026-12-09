import { createApp } from "./src/app.js";
import { getEnvConfig } from "./src/config/env.js";

const app = createApp();

export default app;

if (!process.env.VERCEL) {
  const env = getEnvConfig();
  app.listen(env.port, () => {
    console.log(
      `Server listening on http://localhost:${env.port} (model: ${env.geminiModel})`
    );
  });
}
