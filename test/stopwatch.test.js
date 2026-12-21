'use strict';

const { test, afterEach } = require('node:test');
const assert = require('node:assert');
const { Stopwatch } = require('../src/stopwatch');

afterEach(() => {
  // No cleanup needed; each test creates its own Stopwatch instance.
});

test('start: inicia el cronómetro desde cero y el tiempo crece', (t) => {
  const sw = new Stopwatch();
  assert.strictEqual(sw.stateName(), 'idle');

  sw.start();
  assert.strictEqual(sw.stateName(), 'running');

  const t1 = sw.elapsedMs();
  assert.ok(t1 >= 0, 'elapsedMs debe ser >= 0 al iniciar');

  // Pequeña pausa real para verificar que el tiempo avanza
  const start = Date.now();
  while (Date.now() - start < 50) {
    // spin wait ~50ms
  }
  const t2 = sw.elapsedMs();
  assert.ok(t2 > t1, 'elapsedMs debe aumentar mientras está en marcha');
});

test('start: iniciar un cronómetro ya en marcha lanza error', (t) => {
  const sw = new Stopwatch();
  sw.start();
  assert.throws(() => sw.start(), /ya está en marcha/);
});

test('pause: detiene el conteo y conserva el tiempo acumulado', (t) => {
  const sw = new Stopwatch();
  sw.start();

  const start = Date.now();
  while (Date.now() - start < 100) {
    // spin wait ~100ms
  }
  const beforePause = sw.elapsedMs();

  sw.pause();
  assert.strictEqual(sw.stateName(), 'paused');

  // Espera real para verificar que el tiempo no avanza mientras está pausado
  const start2 = Date.now();
  while (Date.now() - start2 < 50) {
    // spin wait ~50ms
  }
  const afterPause = sw.elapsedMs();
  assert.ok(Math.abs(afterPause - beforePause) < 5, 'elapsedMs no debe cambiar tras pausar (tolerancia 5ms)');
});

test('pause: pausar un cronómetro detenido lanza error', (t) => {
  const sw = new Stopwatch();
  assert.throws(() => sw.pause(), /no está en marcha/);
});

test('pause: pausar un cronómetro ya pausado lanza error', (t) => {
  const sw = new Stopwatch();
  sw.start();
  sw.pause();
  assert.throws(() => sw.pause(), /no está en marcha/);
});

test('resume: continúa desde el tiempo acumulado', (t) => {
  const sw = new Stopwatch();
  sw.start();

  const start = Date.now();
  while (Date.now() - start < 100) {
    // spin wait ~100ms
  }
  const beforePause = sw.elapsedMs();

  sw.pause();
  const afterPause = sw.elapsedMs();
  assert.ok(Math.abs(afterPause - beforePause) < 5, 'elapsedMs no debe cambiar tras pausar (tolerancia 5ms)');

  // Pequeña pausa real
  const start2 = Date.now();
  while (Date.now() - start2 < 50) {
    // spin wait ~50ms
  }
  const stillPaused = sw.elapsedMs();
  assert.ok(Math.abs(stillPaused - afterPause) < 5, 'elapsedMs no debe cambiar mientras está pausado (tolerancia 5ms)');

  sw.resume();
  assert.strictEqual(sw.stateName(), 'running');

  const start3 = Date.now();
  while (Date.now() - start3 < 50) {
    // spin wait ~50ms
  }
  const afterResume = sw.elapsedMs();
  assert.ok(afterResume > afterPause, 'elapsedMs debe aumentar tras reanudar');
});

test('resume: reanudar un cronómetro que no está pausado lanza error', (t) => {
  const sw = new Stopwatch();
  assert.throws(() => sw.resume(), /no está pausado/);

  sw.start();
  assert.throws(() => sw.resume(), /no está pausado/);
});

test('reset: deja el cronómetro en cero y lo detiene', (t) => {
  const sw = new Stopwatch();
  sw.start();

  const start = Date.now();
  while (Date.now() - start < 100) {
    // spin wait ~100ms
  }
  sw.pause();
  assert.ok(sw.elapsedMs() > 0, 'debe haber tiempo acumulado antes de reset');

  sw.reset();
  assert.strictEqual(sw.stateName(), 'idle');
  assert.strictEqual(sw.elapsedMs(), 0);
  assert.strictEqual(sw.show(), '00:00:00.00');
});

test('show: formato HH:MM:SS.cc', (t) => {
  const sw = new Stopwatch();
  assert.strictEqual(sw.show(), '00:00:00.00');

  sw.start();
  const shown = sw.show();
  assert.match(shown, /^\d{2}:\d{2}:\d{2}\.\d{2}$/, 'formato debe ser HH:MM:SS.cc');
});

test('transiciones inválidas no cambian el estado', (t) => {
  const sw = new Stopwatch();

  // Pausar sin iniciar
  assert.throws(() => sw.pause(), /no está en marcha/);
  assert.strictEqual(sw.stateName(), 'idle');

  // Reanudar sin iniciar
  assert.throws(() => sw.resume(), /no está pausado/);
  assert.strictEqual(sw.stateName(), 'idle');

  sw.start();
  sw.pause();

  // Pausar de nuevo sin reanudar
  assert.throws(() => sw.pause(), /no está en marcha/);
  assert.strictEqual(sw.stateName(), 'paused');
});
