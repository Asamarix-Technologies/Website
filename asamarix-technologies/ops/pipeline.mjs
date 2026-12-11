// Local-only reporting for one cohort of inquiries. Input is an anonymized CRM export
// in the documented JSON format. Nothing is uploaded and no external package is needed.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { channels } from "../public/assets/channels.js";

const stages = ["inquiry", "qualified", "proposal", "won", "lost"];
function dateDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0,10) !== value) throw new Error("Use valid YYYY-MM-DD dates.");
  return value;
}
const rate = (a,b) => b ? Math.round(1000*a/b)/10 : null;
export function summarize(rows, asOf) {
  dateDay(asOf);
  if (!Array.isArray(rows)) throw new Error("Input must be an array.");
  const ids = new Set(), counts = Object.fromEntries(stages.map(x => [x,0])), byChannel = {};
  const replies = [], due = [];
  let meetings = 0, qualified = 0, proposals = 0;
  for (const row of rows) {
    if (!row || !/^[A-Za-z0-9_-]{1,64}$/.test(row.id || "") || ids.has(row.id) ||
        !stages.includes(row.stage) || ![...channels,"unknown"].includes(row.channel))
      throw new Error("Each row needs a unique reference, recognized stage and recognized channel.");
    ids.add(row.id); const received = dateDay(row.received);
    if (received > asOf) throw new Error("Cohort includes an inquiry after the reporting date.");
    const closed = row.stage === "won" || row.stage === "lost";
    for (const key of ["replied","meeting","qualified","proposed"]) {
      if (row[key] && (dateDay(row[key]) < received || row[key] > asOf)) throw new Error("Milestone outside the reporting window.");
    }
    if (["qualified","proposal","won"].includes(row.stage) && !row.qualified) throw new Error("Qualified stage needs a qualification date.");
    if (["proposal","won"].includes(row.stage) && !row.proposed) throw new Error("Proposal stage needs a proposal date.");
    if (row.proposed && (!row.qualified || row.proposed < row.qualified)) throw new Error("A proposal must follow qualification.");
    if (!closed && !row.nextAction) throw new Error("Open inquiries need a next action date.");
    if (row.nextAction) dateDay(row.nextAction);
    counts[row.stage]++; byChannel[row.channel] = (byChannel[row.channel] || 0) + 1;
    if (row.replied) replies.push((Date.parse(row.replied)-Date.parse(received))/86400000);
    if (row.meeting) meetings++; if (row.qualified) qualified++; if (row.proposed) proposals++;
    if (!closed && row.nextAction <= asOf) due.push({ id: row.id, due: row.nextAction });
  }
  replies.sort((a,b)=>a-b);
  const mid = Math.floor(replies.length/2);
  const median = !replies.length ? null : (replies[(replies.length-1)>>1] + replies[mid])/2;
  return { asOf, inquiries: rows.length, currentStages: counts, inquiriesByChannel: byChannel,
    reachedQualification: qualified, reachedProposal: proposals, heldMeeting: meetings,
    qualifiedPercent: rate(qualified, rows.length), heldMeetingPercent: rate(meetings,rows.length),
    proposalToWinPercent: rate(counts.won,proposals), closedWinPercent: rate(counts.won,counts.won+counts.lost),
    repliesRecorded: replies.length, medianFirstReplyCalendarDays: median,
    followUpDue: due.sort((a,b)=>a.due.localeCompare(b.due)||a.id.localeCompare(b.id)) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (!process.argv[2]) throw new Error("Usage: node ops/pipeline.mjs <cohort.json> [YYYY-MM-DD]");
    console.log(JSON.stringify(summarize(JSON.parse(readFileSync(process.argv[2],"utf8")), process.argv[3] || new Date().toISOString().slice(0,10)),null,2));
  } catch (error) { console.error(error instanceof SyntaxError ? "Invalid JSON in input file." : error.message); process.exitCode=1; }
}
