'use strict';

const { hrtime } = process;

class Stopwatch {
  constructor() {
    this.state = 'idle'; // idle | running | paused
    this.accumulatedMs = 0;
    this.startTimeNs = null;
  }

  start() {
    if (this.state === 'running') {
      throw new Error('El cronómetro ya está en marcha.');
    }
    if (this.state === 'idle') {
      this.accumulatedMs = 0;
    }
    this.startTimeNs = hrtime.bigint();
    this.state = 'running';
  }

  pause() {
    if (this.state !== 'running') {
      throw new Error('No se puede pausar un cronómetro que no está en marcha.');
    }
    const nowNs = hrtime.bigint();
    const segmentMs = Number(nowNs - this.startTimeNs) / 1_000_000;
    this.accumulatedMs += segmentMs;
    this.startTimeNs = null;
    this.state = 'paused';
  }

  resume() {
    if (this.state !== 'paused') {
      throw new Error('No se puede reanudar un cronómetro que no está pausado.');
    }
    this.startTimeNs = hrtime.bigint();
    this.state = 'running';
  }

  reset() {
    this.state = 'idle';
    this.accumulatedMs = 0;
    this.startTimeNs = null;
  }

  show() {
    let elapsedMs = this.accumulatedMs;
    if (this.state === 'running') {
      const nowNs = hrtime.bigint();
      elapsedMs += Number(nowNs - this.startTimeNs) / 1_000_000;
    }
    return formatTime(elapsedMs);
  }

  stateName() {
    return this.state;
  }

  elapsedMs() {
    let elapsedMs = this.accumulatedMs;
    if (this.state === 'running') {
      const nowNs = hrtime.bigint();
      elapsedMs += Number(nowNs - this.startTimeNs) / 1_000_000;
    }
    return elapsedMs;
  }
}

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const cs = Math.floor((ms % 1000) / 10);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

module.exports = { Stopwatch };
