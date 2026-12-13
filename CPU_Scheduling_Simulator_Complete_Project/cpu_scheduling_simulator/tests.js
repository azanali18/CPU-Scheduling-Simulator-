const assert = require('node:assert/strict');
const Scheduler = require('./scheduler.js');

function close(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < 0.005, `${message}: expected ${expected}, received ${actual}`);
}

const sample = [
  { id: 'P1', arrival: 0, burst: 5 },
  { id: 'P2', arrival: 1, burst: 3 },
  { id: 'P3', arrival: 2, burst: 8 },
  { id: 'P4', arrival: 3, burst: 2 }
];

const fcfs = Scheduler.runFCFS(sample);
assert.deepEqual(fcfs.timeline.map(x => [x.processId, x.start, x.end]), [
  ['P1', 0, 5], ['P2', 5, 8], ['P3', 8, 16], ['P4', 16, 18]
]);
close(fcfs.averageWaiting, 5.75, 'FCFS average waiting');
close(fcfs.averageTurnaround, 10.25, 'FCFS average turnaround');

const sjf = Scheduler.runSJF(sample);
assert.deepEqual(sjf.timeline.map(x => [x.processId, x.start, x.end]), [
  ['P1', 0, 5], ['P4', 5, 7], ['P2', 7, 10], ['P3', 10, 18]
]);
close(sjf.averageWaiting, 4, 'SJF average waiting');
close(sjf.averageTurnaround, 8.5, 'SJF average turnaround');

const rrInput = [
  { id: 'P1', arrival: 0, burst: 5 },
  { id: 'P2', arrival: 1, burst: 3 },
  { id: 'P3', arrival: 2, burst: 1 }
];
const rr = Scheduler.runRoundRobin(rrInput, 2);
assert.deepEqual(rr.timeline.map(x => [x.processId, x.start, x.end]), [
  ['P1', 0, 2], ['P2', 2, 4], ['P3', 4, 5], ['P1', 5, 7], ['P2', 7, 8], ['P1', 8, 9]
]);
close(rr.averageWaiting, 10 / 3, 'RR average waiting');
close(rr.averageTurnaround, 19 / 3, 'RR average turnaround');

const idle = Scheduler.runFCFS([
  { id: 'P1', arrival: 2, burst: 3 },
  { id: 'P2', arrival: 7, burst: 2 }
]);
assert.deepEqual(idle.timeline.map(x => [x.processId, x.start, x.end]), [
  ['IDLE', 0, 2], ['P1', 2, 5], ['IDLE', 5, 7], ['P2', 7, 9]
]);
close(idle.averageWaiting, 0, 'idle example average waiting');

assert.throws(() => Scheduler.runFCFS([]), /at least one process/i);
assert.throws(() => Scheduler.runFCFS([{ id: 'P1', arrival: -1, burst: 2 }]), /arrival time/i);
assert.throws(() => Scheduler.runFCFS([{ id: 'P1', arrival: 0, burst: 0 }]), /burst time/i);
assert.throws(() => Scheduler.runFCFS([{ id: 'P1', arrival: 0, burst: 2 }, { id: 'p1', arrival: 1, burst: 3 }]), /duplicated/i);
assert.throws(() => Scheduler.runRoundRobin(rrInput, 0), /time quantum/i);

console.log('All CPU Scheduling Simulator calculation tests passed.');
