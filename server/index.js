import { createApp } from "./src/app.js";
import { getEnvConfig } from "./src/config/env.js";

const env = getEnvConfig();
const app = createApp();

app.listen(env.port, () => {
  console.log(
    `Server listening on http://localhost:${env.port} (model: ${env.geminiModel})`
  );
});
