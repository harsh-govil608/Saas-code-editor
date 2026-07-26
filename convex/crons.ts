import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

// Convex cron registry. Previously `cleanupInactivePresence` existed but nothing
// ever invoked it, so stale presence rows accumulated forever. This runs it on a
// schedule so users who close their tab without a clean `beforeunload` are marked
// offline within ~5 minutes.
const crons = cronJobs();

crons.interval(
  "cleanup inactive presence",
  { minutes: 5 },
  api.presence.cleanupInactivePresence,
  {}
);

export default crons;
