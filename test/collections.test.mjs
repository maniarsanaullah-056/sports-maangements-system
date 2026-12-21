import {test} from "node:test";
import assert from "node:assert/strict";
import {collectionQuery} from "../lib/collections.mjs";

test("one selected day produces an exclusive midnight boundary", () => {
  const params=collectionQuery("2026-12-21","2026-12-21");
  assert.equal(params.get("from"),"2026-12-21T00:00:00.000Z");
  assert.equal(params.get("to"),"2026-12-22T00:00:00.000Z");
});

test("through date includes the 31st valid day and handles rollover", () => {
  assert.equal(collectionQuery("2026-12-01","2026-12-31").get("to"),"2027-01-01T00:00:00.000Z");
});

test("invalid dates and oversized or reversed ranges are rejected locally", () => {
  for (const [a,b] of [["2026-02-30","2026-02-30"],["2026-12-02","2026-12-01"],["2026-12-01","2027-01-01"]]) {
    assert.throws(()=>collectionQuery(a,b));
  }
});
