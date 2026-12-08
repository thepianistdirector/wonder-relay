import { ROOM_SCHEMA_VERSION } from "./engine/schema";

const app = document.getElementById("app");
if (app) {
  app.dataset.schemaVersion = String(ROOM_SCHEMA_VERSION);
}
