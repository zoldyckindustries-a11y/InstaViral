import handler from "vinext/server/fetch-handler";
import { runScheduled } from "../lib/scheduled";

export default {
  fetch: handler.fetch,
  async scheduled(controller: { cron: string }) {
    await runScheduled(controller.cron);
  },
};
