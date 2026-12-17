import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval("raise new To do notifications", { minutes: 15 }, internal.tasks.sweepNow, {});
crons.interval("empty the To do archive", { hours: 1 }, internal.tasks.purgeArchive, {});

export default crons;
