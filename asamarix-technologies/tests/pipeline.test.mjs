import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summarize } from "../ops/pipeline.mjs";
const rows = JSON.parse(readFileSync(new URL("../ops/example.json", import.meta.url)));
test("summarizes an anonymized cohort without inflating win or reply rates", () => {
  const report = summarize(rows,"2026-11-30");
  assert.equal(report.closedWinPercent,50); assert.equal(report.proposalToWinPercent,100);
  assert.equal(report.medianFirstReplyCalendarDays,.5); assert.equal(report.repliesRecorded,2);
  assert.equal(report.qualifiedPercent,33.3); assert.deepEqual(report.followUpDue,[{id:"demo-02",due:"2026-11-16"}]);
  assert.equal(summarize([],"2026-11-30").closedWinPercent,null);
});
test("rejects duplicate records, impossible dates and unactionable open leads", () => {
  for (const invalid of [[...rows,rows[0]],[{...rows[0],received:"2026-02-30"}],[{...rows[1],nextAction:null}]])
    assert.throws(()=>summarize(invalid,"2026-11-30"));
});
