import assert from "node:assert/strict";
import test from "node:test";

import {
  countInclusiveDays,
  parseDateOnly,
  proratePlatformPlan,
} from "./prorate-platform-plan.ts";

const start = parseDateOnly("2026-10-01");

test("start date is day 1", () => {
  assert.equal(countInclusiveDays(start, parseDateOnly("2026-10-01")), 1);
});

test("day 3 of a 30 Bs plan refunds 27", () => {
  const result = proratePlatformPlan({
    salePriceBs: 30,
    durationDays: 30,
    startsAt: start,
    asOf: parseDateOnly("2026-10-03"),
  });
  assert.equal(result.daysUsed, 3);
  assert.equal(result.consumedBs, 3);
  assert.equal(result.refundBs, 27);
});

test("elapsed days cap at the plan length", () => {
  const result = proratePlatformPlan({
    salePriceBs: 30,
    durationDays: 30,
    startsAt: start,
    asOf: parseDateOnly("2026-12-01"),
  });
  assert.equal(result.daysUsed, 30);
  assert.equal(result.refundBs, 0);
});

test("uneven split does not drift a centavo", () => {
  const result = proratePlatformPlan({
    salePriceBs: 20,
    durationDays: 30,
    startsAt: start,
    asOf: parseDateOnly("2026-10-10"),
  });
  assert.equal(result.daysUsed, 10);
  assert.equal(result.consumedBs, 6.67);
  assert.equal(result.refundBs, 13.33);
  assert.equal(result.consumedBs + result.refundBs, 20);
});

test("before the start date nothing is consumed", () => {
  const result = proratePlatformPlan({
    salePriceBs: 30,
    durationDays: 30,
    startsAt: start,
    asOf: parseDateOnly("2026-09-30"),
  });
  assert.equal(result.daysUsed, 0);
  assert.equal(result.consumedBs, 0);
  assert.equal(result.refundBs, 30);
});
