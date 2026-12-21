'use strict';

const { hrtime } = require('process');

const IDLE = 'idle';
const RUNNING = 'running';
const PAUSED = 'paused';

/**
 * Simple stopwatch with millisecond precision.
 * Time lives in memory only; no persistence.
 */
class Stopwatch {
  constructor() {
    this._state = IDLE;
    this._elapsedMs = 0;
    this._startTime = null;
  }

  /**
   * Start counting from zero. Throws if already running.
   */
  start() {
    if (this._state === RUNNING) {
      throw new Error('El cronómetro ya está en marcha');
    }
    this._state = RUNNING;
    this._startTime = hrtime.bigint();
  }

  /**
   * Pause counting. Throws if not running.
   */
  pause() {
    if (this._state !== RUNNING) {
      throw new Error('El cronómetro no está en marcha');
    }
    const now = hrtime.bigint();
    this._elapsedMs += Number(now - this._startTime) / 1_000_000;
    this._startTime = null;
    this._state = PAUSED;
  }

  /**
   * Resume from paused value. Throws if not paused.
   */
  resume() {
    if (this._state !== PAUSED) {
      throw new Error('El cronómetro no está pausado');
    }
    this._state = RUNNING;
    this._startTime = hrtime.bigint();
  }

  /**
   * Reset to zero and stop.
   */
  reset() {
    this._state = IDLE;
    this._elapsedMs = 0;
    this._startTime = null;
  }

  /**
   * Return current state name: 'idle' | 'running' | 'paused'.
   */
  stateName() {
    return this._state;
  }

  /**
   * Return elapsed time in milliseconds.
   */
  elapsedMs() {
    if (this._state === RUNNING) {
      const now = hrtime.bigint();
      return this._elapsedMs + Number(now - this._startTime) / 1_000_000;
    }
    return this._elapsedMs;
  }

  /**
   * Format elapsed time as HH:MM:SS.cc (centiseconds).
   */
  show() {
    const ms = Math.floor(this.elapsedMs());
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centis = Math.floor((ms % 1000) / 10);
    return (
      String(hours).padStart(2, '0') +
      ':' +
      String(minutes).padStart(2, '0') +
      ':' +
      String(seconds).padStart(2, '0') +
      '.' +
      String(centis).padStart(2, '0')
    );
  }
}

module.exports = { Stopwatch };
