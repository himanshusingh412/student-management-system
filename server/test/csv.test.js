import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toCsv } from '../src/csv.js';

test('escapes quotes and spreadsheet formulas', () => {
  assert.equal(toCsv(['Name'], [['A "B", C'], ['=1+1'], [null], [-2]]),
    '"Name"\r\n"A ""B"", C"\r\n"\'=1+1"\r\n""\r\n"-2"\r\n');
});
