import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPredictedDisposition } from '../src/services/predictionApi.ts';

test('parses the legacy single-category disposition string', () => {
  assert.equal(
    getPredictedDisposition('{Discharged/Other": "82%"}"'),
    '急診留觀／出院 82%',
  );
});

test('parses multiple legacy disposition entries and selects the highest probability', () => {
  assert.equal(
    getPredictedDisposition('{Ward": "60%"       Discharged/Other: "40%"}"'),
    '一般病房 60%',
  );
});

test('continues to support valid JSON disposition objects', () => {
  assert.equal(
    getPredictedDisposition({ ICU: '0.72', Ward: '0.21', Discharge: '0.07' }),
    '加護病房 72%',
  );
});
