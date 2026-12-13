/*
 * CPU Scheduling Simulator - scheduling calculations
 * Algorithms: FCFS, non-preemptive SJF and Round Robin.
 * This file has no browser dependencies so the algorithms can also be tested with Node.js.
 */
(function (root) {
  "use strict";

  const MAX_PROCESSES = 20;

  function validateProcesses(processes) {
    if (!Array.isArray(processes) || processes.length === 0) {
      throw new Error("Add at least one process before running a simulation.");
    }
    if (processes.length > MAX_PROCESSES) {
      throw new Error(`The simulator supports up to ${MAX_PROCESSES} processes.`);
    }

    const seenIds = new Set();
    return processes.map((process, index) => {
      const id = String(process.id ?? "").trim();
      const arrival = Number(process.arrival);
      const burst = Number(process.burst);
      const key = id.toLowerCase();

      if (!id) throw new Error(`Process ${index + 1} needs a process ID.`);
      if (seenIds.has(key)) throw new Error(`Process ID "${id}" is duplicated. Use a unique ID for every process.`);
      if (!Number.isInteger(arrival) || arrival < 0) throw new Error(`${id}: arrival time must be a whole number of 0 or greater.`);
      if (!Number.isInteger(burst) || burst <= 0) throw new Error(`${id}: burst time must be a positive whole number.`);

      seenIds.add(key);
      return { id, arrival, burst, inputIndex: index };
    });
  }

  function addSegment(timeline, processId, start, end) {
    if (end <= start) return;
    timeline.push({ processId, start, end, duration: end - start, idle: processId === "IDLE" });
  }

  function calculateMetrics(processes, completionTimes, timeline, algorithm) {
    const rows = processes.map((process) => {
      const completion = completionTimes.get(process.id);
      const turnaround = completion - process.arrival;
      const waiting = turnaround - process.burst;
      return {
        id: process.id,
        arrival: process.arrival,
        burst: process.burst,
        completion,
        turnaround,
        waiting
      };
    });

    const totalWaiting = rows.reduce((sum, row) => sum + row.waiting, 0);
    const totalTurnaround = rows.reduce((sum, row) => sum + row.turnaround, 0);
    return {
      algorithm,
      timeline,
      rows,
      averageWaiting: totalWaiting / rows.length,
      averageTurnaround: totalTurnaround / rows.length,
      completedCount: rows.length,
      totalTime: timeline.length ? timeline[timeline.length - 1].end : 0
    };
  }

  function runFCFS(inputProcesses) {
    const processes = validateProcesses(inputProcesses);
    const ordered = [...processes].sort((a, b) => a.arrival - b.arrival || a.inputIndex - b.inputIndex);
    const timeline = [];
    const completionTimes = new Map();
    let time = 0;

    for (const process of ordered) {
      if (time < process.arrival) {
        addSegment(timeline, "IDLE", time, process.arrival);
        time = process.arrival;
      }
      const start = time;
      time += process.burst;
      addSegment(timeline, process.id, start, time);
      completionTimes.set(process.id, time);
    }

    return calculateMetrics(processes, completionTimes, timeline, "FCFS");
  }

  function runSJF(inputProcesses) {
    const processes = validateProcesses(inputProcesses);
    const remaining = [...processes];
    const timeline = [];
    const completionTimes = new Map();
    let time = 0;

    while (remaining.length > 0) {
      const ready = remaining.filter((process) => process.arrival <= time);
      if (ready.length === 0) {
        const nextArrival = Math.min(...remaining.map((process) => process.arrival));
        addSegment(timeline, "IDLE", time, nextArrival);
        time = nextArrival;
        continue;
      }

      ready.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival || a.inputIndex - b.inputIndex);
      const process = ready[0];
      const start = time;
      time += process.burst;
      addSegment(timeline, process.id, start, time);
      completionTimes.set(process.id, time);
      remaining.splice(remaining.findIndex((item) => item.id === process.id), 1);
    }

    return calculateMetrics(processes, completionTimes, timeline, "SJF");
  }

  function runRoundRobin(inputProcesses, quantum) {
    const processes = validateProcesses(inputProcesses);
    const timeQuantum = Number(quantum);
    if (!Number.isInteger(timeQuantum) || timeQuantum <= 0) {
      throw new Error("Round Robin time quantum must be a positive whole number.");
    }

    const ordered = [...processes].sort((a, b) => a.arrival - b.arrival || a.inputIndex - b.inputIndex);
    const remaining = new Map(ordered.map((process) => [process.id, process.burst]));
    const completionTimes = new Map();
    const timeline = [];
    const readyQueue = [];
    let nextArrivalIndex = 0;
    let time = 0;

    function enqueueArrivalsUpTo(currentTime) {
      while (nextArrivalIndex < ordered.length && ordered[nextArrivalIndex].arrival <= currentTime) {
        readyQueue.push(ordered[nextArrivalIndex]);
        nextArrivalIndex += 1;
      }
    }

    while (completionTimes.size < processes.length) {
      enqueueArrivalsUpTo(time);

      if (readyQueue.length === 0) {
        const nextArrival = ordered[nextArrivalIndex].arrival;
        if (time < nextArrival) {
          addSegment(timeline, "IDLE", time, nextArrival);
          time = nextArrival;
        }
        enqueueArrivalsUpTo(time);
      }

      const process = readyQueue.shift();
      const available = remaining.get(process.id);
      const runDuration = Math.min(timeQuantum, available);
      const start = time;
      time += runDuration;
      addSegment(timeline, process.id, start, time);
      remaining.set(process.id, available - runDuration);

      // New arrivals join the queue before the unfinished process is placed at the back.
      enqueueArrivalsUpTo(time);

      if (remaining.get(process.id) > 0) {
        readyQueue.push(process);
      } else {
        completionTimes.set(process.id, time);
      }
    }

    return calculateMetrics(processes, completionTimes, timeline, "RR");
  }

  function runSimulation(algorithm, processes, quantum) {
    switch (algorithm) {
      case "FCFS": return runFCFS(processes);
      case "SJF": return runSJF(processes);
      case "RR": return runRoundRobin(processes, quantum);
      default: throw new Error("Choose a valid scheduling algorithm.");
    }
  }

  const api = { MAX_PROCESSES, validateProcesses, runFCFS, runSJF, runRoundRobin, runSimulation };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SchedulingSimulator = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
