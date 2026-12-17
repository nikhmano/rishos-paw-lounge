import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval("empty the To do archive", { hours: 1 }, internal.tasks.purgeArchive, {});

export default crons;
