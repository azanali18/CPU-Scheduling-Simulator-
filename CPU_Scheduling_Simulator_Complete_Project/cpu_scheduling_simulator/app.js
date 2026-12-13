/* CPU Scheduling Simulator - browser interface */
(function () {
  "use strict";

  const STORAGE_KEY = "cpuSchedulingSimulator.v1";
  const COLORS = ["#3972d6", "#0e8b87", "#7958c8", "#bd7a27", "#3c8b61", "#bd5b75", "#4d78a8", "#7c8795"];
  const SAMPLE_PROCESSES = [
    { id: "P1", arrival: 0, burst: 5 },
    { id: "P2", arrival: 1, burst: 3 },
    { id: "P3", arrival: 2, burst: 8 },
    { id: "P4", arrival: 3, burst: 2 }
  ];

  const elements = {
    form: document.getElementById("process-form"),
    processId: document.getElementById("process-id"),
    arrival: document.getElementById("arrival-time"),
    burst: document.getElementById("burst-time"),
    formMessage: document.getElementById("form-message"),
    processBody: document.getElementById("process-table-body"),
    processCount: document.getElementById("process-count"),
    clearProcesses: document.getElementById("clear-processes"),
    loadSample: document.getElementById("load-sample"),
    algorithm: document.getElementById("algorithm-select"),
    algorithmNote: document.getElementById("algorithm-note"),
    quantumField: document.getElementById("quantum-field"),
    quantum: document.getElementById("time-quantum"),
    run: document.getElementById("run-simulation"),
    runMessage: document.getElementById("run-message"),
    results: document.getElementById("results-section"),
    resultsSummary: document.getElementById("results-summary"),
    gantt: document.getElementById("gantt-chart"),
    totalTime: document.getElementById("total-time-label"),
    averageWaiting: document.getElementById("average-waiting"),
    averageTurnaround: document.getElementById("average-turnaround"),
    completedCount: document.getElementById("completed-count"),
    resultsBody: document.getElementById("results-table-body"),
    storageStatus: document.getElementById("storage-status"),
    print: document.getElementById("print-results")
  };

  let processes = [];
  let lastResult = null;
  let storageAvailable = true;

  function showMessage(element, message, success) {
    element.textContent = message;
    element.classList.toggle("success", Boolean(success));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function setNextProcessId() {
    let number = 1;
    const ids = new Set(processes.map((process) => process.id.toLowerCase()));
    while (ids.has(`p${number}`)) number += 1;
    elements.processId.value = `P${number}`;
  }

  function saveState() {
    if (!storageAvailable) return;
    try {
      const state = {
        processes,
        algorithm: elements.algorithm.value,
        quantum: elements.quantum.value,
        lastResult
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      elements.storageStatus.innerHTML = '<span class="storage-icon" aria-hidden="true">●</span> Saved in this browser';
    } catch (error) {
      storageAvailable = false;
      elements.storageStatus.textContent = "Browser storage is unavailable; changes will last only for this session.";
    }
  }

  function loadState() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const state = JSON.parse(stored);
      if (Array.isArray(state.processes)) {
        processes = SchedulingSimulator.validateProcesses(state.processes);
      }
      if (["FCFS", "SJF", "RR"].includes(state.algorithm)) elements.algorithm.value = state.algorithm;
      if (state.quantum !== undefined) elements.quantum.value = state.quantum;
      if (state.lastResult && Array.isArray(state.lastResult.timeline) && Array.isArray(state.lastResult.rows)) {
        lastResult = state.lastResult;
      }
    } catch (error) {
      // Ignore outdated or malformed saved data and start with a clean state.
      processes = [];
      lastResult = null;
    }
  }

  function renderProcesses() {
    elements.processCount.textContent = `${processes.length} / ${SchedulingSimulator.MAX_PROCESSES}`;
    if (processes.length === 0) {
      elements.processBody.innerHTML = '<tr class="empty-row"><td colspan="4">No processes added yet. Add a process or load the sample data.</td></tr>';
    } else {
      elements.processBody.innerHTML = processes.map((process, index) => `
        <tr>
          <td><span class="process-id-pill">${escapeHtml(process.id)}</span></td>
          <td>${process.arrival}</td>
          <td>${process.burst}</td>
          <td><button class="remove-button" type="button" data-remove-index="${index}" aria-label="Remove process ${escapeHtml(process.id)}" title="Remove ${escapeHtml(process.id)}">×</button></td>
        </tr>`).join("");
    }
    setNextProcessId();
  }

  function algorithmDescription() {
    const descriptions = {
      FCFS: "Processes run in order of arrival. Once a process starts, it runs until completion.",
      SJF: "The available process with the shortest burst time runs next. This project uses non-preemptive SJF.",
      RR: "Each ready process receives a turn for up to the selected time quantum. Unfinished processes return to the end of the ready queue."
    };
    const labels = { FCFS: "FCFS", SJF: "SJF (Non-preemptive)", RR: "Round Robin" };
    elements.algorithmNote.innerHTML = `<strong>${labels[elements.algorithm.value]}</strong><p>${descriptions[elements.algorithm.value]}</p>`;
    elements.quantumField.hidden = elements.algorithm.value !== "RR";
  }

  function colorForProcess(id, processIds) {
    if (id === "IDLE") return "#dfe5ed";
    const index = processIds.indexOf(id);
    return COLORS[(index < 0 ? 0 : index) % COLORS.length];
  }

  function renderGantt(result) {
    const processIds = result.rows.map((row) => row.id);
    elements.gantt.innerHTML = result.timeline.map((segment) => {
      const isIdle = segment.idle || segment.processId === "IDLE";
      const color = colorForProcess(segment.processId, processIds);
      const title = isIdle
        ? `CPU idle from ${segment.start} to ${segment.end}`
        : `${segment.processId}: ${segment.start} to ${segment.end}`;
      return `<div class="gantt-block${isIdle ? " idle" : ""}" style="--block-color:${color}; flex-grow:${Math.max(segment.duration, 1)}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">
        <strong>${escapeHtml(segment.processId)}</strong>
        <small>${segment.start} – ${segment.end}</small>
        <span class="block-duration">${segment.duration} unit${segment.duration === 1 ? "" : "s"}</span>
      </div>`;
    }).join("");
    elements.totalTime.textContent = `Total elapsed time: ${result.totalTime} units`;
  }

  function renderResults(result) {
    const names = { FCFS: "First Come First Served (FCFS)", SJF: "Shortest Job First (non-preemptive SJF)", RR: `Round Robin (quantum ${Number(elements.quantum.value)})` };
    elements.resultsSummary.textContent = `${names[result.algorithm]} · ${result.completedCount} process${result.completedCount === 1 ? "" : "es"} completed`;
    renderGantt(result);
    elements.averageWaiting.textContent = result.averageWaiting.toFixed(2);
    elements.averageTurnaround.textContent = result.averageTurnaround.toFixed(2);
    elements.completedCount.textContent = String(result.completedCount);
    elements.resultsBody.innerHTML = result.rows.map((row) => `
      <tr>
        <td>${escapeHtml(row.id)}</td>
        <td>${row.arrival}</td>
        <td>${row.burst}</td>
        <td>${row.completion}</td>
        <td>${row.turnaround}</td>
        <td>${row.waiting}</td>
      </tr>`).join("");
    elements.results.hidden = false;
  }

  function invalidateResults() {
    lastResult = null;
    elements.results.hidden = true;
    elements.runMessage.textContent = "";
  }

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    showMessage(elements.formMessage, "", false);

    const id = elements.processId.value.trim();
    const arrival = Number(elements.arrival.value);
    const burst = Number(elements.burst.value);

    if (!id) return showMessage(elements.formMessage, "Enter a process ID.", false);
    if (processes.some((process) => process.id.toLowerCase() === id.toLowerCase())) {
      return showMessage(elements.formMessage, `Process ID "${id}" is already in the list. Choose a unique ID.`, false);
    }
    if (elements.arrival.value.trim() === "" || !Number.isInteger(arrival) || arrival < 0) {
      return showMessage(elements.formMessage, "Arrival time must be a whole number of 0 or greater.", false);
    }
    if (elements.burst.value.trim() === "" || !Number.isInteger(burst) || burst <= 0) {
      return showMessage(elements.formMessage, "Burst time must be a positive whole number.", false);
    }
    if (processes.length >= SchedulingSimulator.MAX_PROCESSES) {
      return showMessage(elements.formMessage, `You can add up to ${SchedulingSimulator.MAX_PROCESSES} processes.`, false);
    }

    processes.push({ id, arrival, burst });
    renderProcesses();
    invalidateResults();
    saveState();
    elements.form.reset();
    setNextProcessId();
    elements.arrival.focus();
    showMessage(elements.formMessage, `${id} added successfully.`, true);
  });

  elements.processBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-index]");
    if (!button) return;
    const index = Number(button.dataset.removeIndex);
    const removed = processes.splice(index, 1)[0];
    renderProcesses();
    invalidateResults();
    saveState();
    showMessage(elements.formMessage, removed ? `${removed.id} removed.` : "Process removed.", true);
  });

  elements.clearProcesses.addEventListener("click", () => {
    if (processes.length === 0) {
      showMessage(elements.formMessage, "There are no processes to clear.", false);
      return;
    }
    processes = [];
    renderProcesses();
    invalidateResults();
    saveState();
    showMessage(elements.formMessage, "All processes cleared.", true);
  });

  elements.loadSample.addEventListener("click", () => {
    processes = SAMPLE_PROCESSES.map((process) => ({ ...process }));
    renderProcesses();
    invalidateResults();
    saveState();
    showMessage(elements.formMessage, "Sample data loaded. You can now run any algorithm.", true);
  });

  elements.algorithm.addEventListener("change", () => {
    algorithmDescription();
    invalidateResults();
    saveState();
  });

  elements.quantum.addEventListener("input", () => {
    invalidateResults();
    saveState();
  });

  elements.run.addEventListener("click", () => {
    showMessage(elements.runMessage, "", false);
    try {
      if (elements.algorithm.value === "RR" && (elements.quantum.value.trim() === "" || !Number.isInteger(Number(elements.quantum.value)) || Number(elements.quantum.value) <= 0)) {
        throw new Error("Round Robin time quantum must be a positive whole number.");
      }
      lastResult = SchedulingSimulator.runSimulation(elements.algorithm.value, processes, elements.quantum.value);
      renderResults(lastResult);
      saveState();
      elements.results.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      elements.results.hidden = true;
      showMessage(elements.runMessage, error.message, false);
    }
  });

  elements.print.addEventListener("click", () => window.print());

  loadState();
  renderProcesses();
  algorithmDescription();
  if (lastResult) renderResults(lastResult);
  else elements.results.hidden = true;
  saveState();
})();
