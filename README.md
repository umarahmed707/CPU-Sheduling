# CPU Scheduling Simulator

A web-based simulator that shows how CPU scheduling algorithms behave on the same set of processes. Built for an Operating Systems course project.

## Features

- FCFS, SJF (non-preemptive), SRTF, Priority (non-preemptive) and Round Robin
- Gantt chart with an **Animate** button
- Completion, turnaround, waiting and response time for each process, with averages
- Side-by-side comparison of all five algorithms
- Add and remove processes (IDs renumber from P1)
- Input validation
- Responsive layout for desktop and mobile

## Tech stack

HTML, CSS and JavaScript. Icons are from Lucide. No backend, database or installation is needed.

## Project structure

```
cpu-scheduler/
├── index.html   # Page structure
├── style.css    # Layout and design
├── script.js    # Scheduling logic and interaction
└── README.md
```

## How to run

1. Download and extract the project.
2. Open `index.html` in any modern browser.

## How to use

1. Enter arrival time, burst time and priority for each process. Use **Add process** for more.
2. Choose an algorithm. For Round Robin, set the time quantum.
3. Click **Run simulation**.
4. Click **Animate** to replay the Gantt chart in execution order.

## Rules used

- A lower priority number means higher priority.
- Ties go to the earlier arrival, then the lower process ID.
- In Round Robin, a newly arrived process joins the queue before the preempted one.
- Response time is the first CPU start time minus arrival time.
- Context-switch overhead and I/O bursts are ignored. The system has a single CPU.

## Formulas

- Turnaround time = Completion time − Arrival time
- Waiting time = Turnaround time − Burst time

## Sample test case (FCFS)

| Process | Arrival | Burst | Priority | Completion | Turnaround | Waiting |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | 0 | 5 | 2 | 5 | 5 | 0 |
| P2 | 1 | 3 | 1 | 8 | 7 | 4 |
| P3 | 2 | 8 | 4 | 16 | 14 | 6 |
| P4 | 3 | 6 | 3 | 22 | 19 | 13 |

Average turnaround time: **11.25**. Average waiting time: **5.75**.

## Author

- Name: [Your Name]
- Roll No: [Roll No]
- Instructor: [Instructor Name]
