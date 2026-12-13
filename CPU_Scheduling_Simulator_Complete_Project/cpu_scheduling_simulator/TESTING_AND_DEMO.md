# Testing and Working Prototype Demonstration

This document provides repeatable checks for the CPU Scheduling Simulator. It is intended to support Sprint 4 testing and the Mid Project Review demonstration.

## A. Manual interface testing checklist

| Test | Action | Expected result |
|---|---|---|
| Add valid process | Enter ID `P1`, arrival `0`, burst `5`; click Add process | P1 appears in the process table |
| Reject blank ID | Leave Process ID blank and submit | A clear validation message appears; no process is added |
| Reject duplicate ID | Add `P1`, then try `p1` | Duplicate is rejected without adding another process |
| Reject negative arrival | Enter arrival `-1` | Input is rejected |
| Reject decimal arrival | Enter arrival `1.5` | Input is rejected |
| Reject zero burst | Enter burst `0` | Input is rejected |
| Reject decimal burst | Enter burst `2.5` | Input is rejected |
| Remove a process | Click the × action beside a process | That process is removed |
| Clear all | Click Clear all | Process list becomes empty |
| Load sample | Click Load sample data | Four sample processes appear |
| Round Robin setting | Select Round Robin | Time quantum field becomes visible |
| Invalid quantum | Select RR and enter `0` or `1.5` | Simulation is blocked with a clear message |
| Browser storage | Add processes, refresh the page | Processes and settings are restored where browser storage is available |
| Empty list | Clear all and click Run simulation | Application asks for at least one process |
| Print | Run a simulation and click Print results | Browser print dialog opens with the results section |

## B. Algorithm calculation test cases

### Test 1 – FCFS

Input processes:

| Process | Arrival | Burst |
|---|---:|---:|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 8 |
| P4 | 3 | 2 |

Expected Gantt order: `P1 (0–5) → P2 (5–8) → P3 (8–16) → P4 (16–18)`.

| Process | Completion | Turnaround | Waiting |
|---|---:|---:|---:|
| P1 | 5 | 5 | 0 |
| P2 | 8 | 7 | 4 |
| P3 | 16 | 14 | 6 |
| P4 | 18 | 15 | 13 |

Expected average waiting time: **5.75**. Expected average turnaround time: **10.25**.

### Test 2 – Non-preemptive SJF

Use the same four input processes. P1 is the only process available at time 0, so it runs first. At time 5, P2, P3 and P4 are ready; the shortest burst is P4, followed by P2, then P3.

Expected Gantt order: `P1 (0–5) → P4 (5–7) → P2 (7–10) → P3 (10–18)`.

| Process | Completion | Turnaround | Waiting |
|---|---:|---:|---:|
| P1 | 5 | 5 | 0 |
| P2 | 10 | 9 | 6 |
| P3 | 18 | 16 | 8 |
| P4 | 7 | 4 | 2 |

Expected average waiting time: **4.00**. Expected average turnaround time: **8.50**.

### Test 3 – Round Robin

Input processes:

| Process | Arrival | Burst |
|---|---:|---:|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 1 |

Time quantum: **2**.

Expected Gantt order: `P1 (0–2) → P2 (2–4) → P3 (4–5) → P1 (5–7) → P2 (7–8) → P1 (8–9)`.

| Process | Completion | Turnaround | Waiting |
|---|---:|---:|---:|
| P1 | 9 | 9 | 4 |
| P2 | 8 | 7 | 4 |
| P3 | 5 | 3 | 2 |

Expected average waiting time: **3.33**. Expected average turnaround time: **6.33**.

### Test 4 – CPU idle time

Input processes: P1 arrival `2`, burst `3`; P2 arrival `7`, burst `2`.

Expected FCFS Gantt order: `IDLE (0–2) → P1 (2–5) → IDLE (5–7) → P2 (7–9)`.

Expected completion times: P1 = 5; P2 = 9. Both waiting times should be 0.

## C. How to record evidence screenshots

Take screenshots from your own browser after running each check. Suggested evidence:

1. **Figure 1 – Main application interface:** process input form, algorithm selector and process table.
2. **Figure 2 – Process validation:** show a rejected invalid value and the message.
3. **Figure 3 – FCFS simulation:** show Gantt chart, per-process table and average values.
4. **Figure 4 – SJF simulation:** show the different execution order using the same sample processes.
5. **Figure 5 – Round Robin simulation:** show the time quantum and the process switching in the Gantt chart.
6. **Figure 6 – Browser storage:** add processes, refresh the page and show the restored list.

Only include screenshots of behaviour you have actually tested.

## D. Suggested five-minute working prototype demonstration

This is a speaking guide. Practise the actions before recording so the demonstration fits the five-minute limit.

**0:00–0:40 – Introduce the prototype**

"This is my CPU Scheduling Simulator, a Single Page Application developed using HTML, CSS and JavaScript. It is designed to help Operating Systems students understand how CPU scheduling algorithms organise processes and how scheduling affects waiting time and turnaround time."

**0:40–1:20 – Add and validate processes**

"The user can enter a process ID, arrival time and burst time. I will load the sample data to demonstrate the process table. The application checks that process IDs are unique, arrival times are non-negative whole numbers and burst times are positive whole numbers. It also displays an error message when the input is invalid."

**1:20–2:15 – Demonstrate FCFS and SJF**

"First, I will run First Come First Served. The processes execute in arrival order, and the Gantt chart shows their start and finish times. Next, I will select Shortest Job First. My implementation uses non-preemptive SJF, which selects the shortest available process whenever the CPU becomes free. The results table shows completion, turnaround and waiting times."

**2:15–3:15 – Demonstrate Round Robin**

"Now I will select Round Robin and enter a time quantum of two. Each ready process receives up to two time units in a turn. If it is not complete, it returns to the end of the ready queue. The Gantt chart makes these turns visible."

**3:15–4:10 – Explain the calculations and storage**

"The application calculates turnaround time by subtracting arrival time from completion time. Waiting time is turnaround time minus burst time. It also calculates the average waiting time and average turnaround time. The current process list, selected algorithm, time quantum and latest result are saved in browser storage, so they can be restored after refreshing the page."

**4:10–5:00 – Testing and limitations**

"I tested invalid inputs, duplicate process IDs, an empty process list, different arrival times and the scheduling calculations against manually worked examples. The current model is limited to one CPU core and up to twenty processes. SJF is non-preemptive. Multi-core scheduling and real operating-system integration are outside this project's scope."

## E. Notes for the ePortfolio

- Update sprint progress using the dates on which you actually completed each task.
- Add screenshots from your own test runs as evidence.
- Mention any issues you personally encountered and how you resolved them.
- Do not claim a test passed until you have performed it.
- Your Professional Development Review should describe your real learning from the Careers and Project Communication sessions.
