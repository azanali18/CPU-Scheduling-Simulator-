CPU Scheduling Simulator

1. Project Information

Project Title: CPU Scheduling Simulator
Student Name: Azan Ali
Module: LHPK4018 – Computing Practice
Stand-up Meeting Leader: Zafar Karmani

2. Project Vision

The vision of this project is to develop an interactive Single Page Application (SPA) that enables students to practise CPU scheduling algorithms through practical simulation. The application aims to help students understand how different scheduling algorithms organise processes and affect waiting time and turnaround time.

3. Project Background

CPU scheduling is an important concept in Operating Systems. It determines how processes are selected and executed by the CPU. Students can find it difficult to understand scheduling behaviour through theoretical explanations and manual calculations alone. The CPU Scheduling Simulator provides a visual learning environment where users can enter processes, select scheduling algorithms and observe simulation results through a Gantt chart.

4. Main Features

Add processes using Process ID, Arrival Time and Burst Time.

Select FCFS (First Come First Served).

Select non-preemptive SJF (Shortest Job First).

Select Round Robin with a user-defined time quantum.

Display process execution using a Gantt chart.

Calculate completion time, waiting time and turnaround time.

Display average waiting time and average turnaround time.

Validate inputs and display appropriate error messages.

Save current simulation data using browser local storage.

5. Technologies Used

HTML – Application structure.

CSS – Application design and layout.

JavaScript – Scheduling algorithms, calculations and application functionality.

Browser Local Storage – Saving simulation data.

6. Project Scope

The application focuses on a single-core CPU scheduling model with a manageable number of processes. It supports FCFS, non-preemptive SJF and Round Robin algorithms. Advanced scheduling features such as multi-core scheduling, priority aging and integration with a real operating system are outside the project scope.

7. Development Plan

The project is divided into four sprints:

Sprint 1: SPA setup, process data structures and input validation.

Sprint 2: Implementation of FCFS, SJF and Round Robin algorithms.

Sprint 3: Gantt chart development, performance calculations and testing.

Sprint 4: Interface improvements, error handling, final testing and demonstration preparation.

8. How to Run the Application

Download or extract the project files.

Open the cpu_scheduling_simulator folder.

Run RUN_SIMULATOR.bat on Windows.

Open http://localhost:8000/index.html in your browser.

Enter processes and select a scheduling algorithm.

Click Run Simulation to view the results.

9. Project Repository

This repository contains the source code, project documentation and testing materials for the CPU Scheduling Simulator.
