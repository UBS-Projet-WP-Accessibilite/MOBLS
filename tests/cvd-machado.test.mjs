import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MACHADO_CVD_TYPES,
  resolveMachadoMatrix,
  serializeMachadoSvgMatrix,
  simulateMachadoRgb,
} from '../src/js/color/cvd-machado.mjs';

function assertMatrixClose(actual, expected, epsilon = 1e-6) {
  assert.equal(actual.length, expected.length);
  actual.forEach((row, rowIndex) => {
    assert.equal(row.length, expected[rowIndex].length);
    row.forEach((value, columnIndex) => {
      assert.ok(
        Math.abs(value - expected[rowIndex][columnIndex]) <= epsilon,
        `matrix[${rowIndex}][${columnIndex}] expected ${expected[rowIndex][columnIndex]}, received ${value}`,
      );
    });
  });
}

test('Machado engine exposes the red-green model scope only', () => {
  assert.deepEqual(MACHADO_CVD_TYPES, ['protan', 'deutan']);
  assert.throws(() => resolveMachadoMatrix('tritan', 1), /Unsupported Machado CVD type/);
  assert.throws(() => resolveMachadoMatrix('achromatopsia', 1), /Unsupported Machado CVD type/);
});

test('zero strength is identity and does not expose mutable matrix state', () => {
  const identity = resolveMachadoMatrix('protan', 0);
  assert.deepEqual(identity, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  identity[0][0] = 0;
  assert.deepEqual(resolveMachadoMatrix('protan', 0), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
});

test('full-strength protan and deutan matrices match Machado 2010 Appendix A', () => {
  assertMatrixClose(resolveMachadoMatrix('protan', 1), [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ]);
  assertMatrixClose(resolveMachadoMatrix('deutan', 1), [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ]);
});

test('intermediate strength interpolates the nearest published 0.1 matrices', () => {
  const lower = resolveMachadoMatrix('protan', 0.8);
  const upper = resolveMachadoMatrix('protan', 0.9);
  const middle = resolveMachadoMatrix('protan', 0.85);
  middle.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
    assert.ok(Math.abs(value - ((lower[rowIndex][columnIndex] + upper[rowIndex][columnIndex]) / 2)) <= 1e-12);
  }));
});

test('simulation preserves neutral greys and clamps channels to display range', () => {
  const grey = simulateMachadoRgb([0.4, 0.4, 0.4], 'deutan', 0.8);
  grey.forEach(value => assert.ok(Math.abs(value - 0.4) <= 1e-6));
  assert.deepEqual(simulateMachadoRgb([-1, 2, Number.NaN], 'protan', 0), [0, 1, 0]);
});

test('SVG serialization produces a complete alpha-preserving color matrix', () => {
  const values = serializeMachadoSvgMatrix('deutan', 0.5).split(' ').map(Number);
  assert.equal(values.length, 20);
  assert.deepEqual(values.slice(15), [0, 0, 0, 1, 0]);
});

