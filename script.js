const $ = id => document.getElementById(id);
const ALGOS = ["FCFS", "SJF", "SRTF", "Priority", "Round Robin"];
const COLORS = ["#4f46e5", "#0f766e", "#b45309", "#be185d", "#0369a1", "#6d28d9"];
// Keep process IDs in order: P1, P2, P3...
function renumber() {
  [...$("rows").children].forEach((tr, i) => tr.cells[0].textContent = `P${i + 1}`);
}

function addRow(arrival = 0, burst = 1, priority = 1) {
  const tr = document.createElement("tr");
  tr.innerHTML = `<td></td>` +
    [["Arrival time", arrival], ["Burst time", burst], ["Priority", priority]]
      .map(([label, v]) => `<td><input type="number" aria-label="${label}" value="${v}"></td>`).join("") +
    `<td><button class="ghost" aria-label="Remove process" title="Remove process"><svg class="icon"><use href="#i-trash"/></svg></button></td>`;
  tr.querySelector("button").onclick = () => { tr.remove(); renumber(); $("output").hidden = true; };
  $("rows").append(tr);
  renumber();
}

// Read and validate input
function readInput() {
  const list = [...$("rows").children].map((tr, i) => {
    const [arrival, burst, priority] = [...tr.querySelectorAll("input")]
      .map(x => x.value === "" ? NaN : Number(x.value));
    return { id: tr.cells[0].textContent, order: i, arrival, burst, priority };
  });
  const q = Number($("quantum").value);
  if (!list.length) throw "Add at least one process.";
  for (const p of list) {
    if (![p.arrival, p.burst, p.priority].every(Number.isInteger)) throw `${p.id}: fill every field with a whole number.`;
    if (p.arrival < 0 || p.arrival > 1000) throw `${p.id}: arrival time must be 0 to 1000.`;
    if (p.burst < 1 || p.burst > 1000) throw `${p.id}: burst time must be 1 to 1000.`;
  }
  if (!Number.isInteger(q) || q < 1) throw "Time quantum must be a whole number, 1 or more.";
  return { list, q };
}

// Time-based simulation: one time unit per step
function simulate(input, algo, q) {
  const procs = input.map(p => ({ ...p, left: p.burst, start: null }));
  const pending = [...procs].sort((a, b) => a.arrival - b.arrival || a.order - b.order);
  const ready = [], gantt = [];
  let time = 0, current = null, slice = 0, done = 0;
  const key = { FCFS: p => p.arrival, SJF: p => p.burst, SRTF: p => p.left, Priority: p => p.priority };

  while (done < procs.length) {
    while (pending.length && pending[0].arrival <= time) ready.push(pending.shift());
    // Round Robin: new arrivals join the queue before the preempted process
    if (current && algo === "Round Robin" && slice === q) { ready.push(current); current = null; }
    // SRTF: running process competes again every time unit
    if (current && algo === "SRTF") { ready.push(current); current = null; }

    if (!current && ready.length) {
      if (algo !== "Round Robin")
        ready.sort((a, b) => key[algo](a) - key[algo](b) || a.arrival - b.arrival || a.order - b.order);
      current = ready.shift();
      slice = 0;
      current.start ??= time;
    }

    const label = current ? current.id : "Idle";
    const last = gantt[gantt.length - 1];
    // Round Robin keeps each quantum as its own block
    if (last && last.id === label && !(algo === "Round Robin" && current && slice === 0)) last.end++;
    else gantt.push({ id: label, order: current?.order, start: time, end: time + 1 });
    time++;

    if (current) {
      current.left--; slice++;
      if (current.left === 0) { current.completion = time; current = null; done++; }
    }
  }

  const rows = procs.map(p => {
    const turnaround = p.completion - p.arrival;
    return { ...p, turnaround, waiting: turnaround - p.burst, response: p.start - p.arrival };
  });
  const avg = k => rows.reduce((s, r) => s + r[k], 0) / rows.length;
  return { gantt, rows, avg: { turnaround: avg("turnaround"), waiting: avg("waiting"), response: avg("response") } };
}

function render() {
  $("error").textContent = "";
  let data;
  try { data = readInput(); }
  catch (message) { $("error").textContent = message; $("output").hidden = true; return; }
  const { list, q } = data, algo = $("algo").value;
  const r = simulate(list, algo, q);
  $("name").textContent = `Gantt chart: ${algo}`;
  $("gantt").innerHTML = r.gantt.map((b, i) =>
    `<div class="block ${b.id === "Idle" ? "idle" : ""}" style="flex:${b.end - b.start} 0 auto;width:${(b.end - b.start) * 8}px;${b.id === "Idle" ? "" : "background:" + COLORS[b.order % COLORS.length]}">${b.id}${i === 0 ? `<span style="transform:none">${b.start}</span>` : ""}<b>${b.end}</b></div>`).join("");

  $("stats").innerHTML = [["turnaround", "turnaround"], ["waiting", "waiting"], ["response", "response"]]
    .map(([k, label]) => `<div class="card"><dt>Average ${label} time</dt><dd>${r.avg[k].toFixed(2)}</dd></div>`).join("");

  $("results").innerHTML = "<tr><th>Process</th><th>Arrival</th><th>Burst</th><th>Priority</th><th>Completion</th><th>Turnaround</th><th>Waiting</th><th>Response</th></tr>" +
    r.rows.map(p => `<tr><td>${p.id}</td><td>${p.arrival}</td><td>${p.burst}</td><td>${p.priority}</td><td>${p.completion}</td><td>${p.turnaround}</td><td>${p.waiting}</td><td>${p.response}</td></tr>`).join("") +
    `<tr><th colspan="5">Average</th><th>${r.avg.turnaround.toFixed(2)}</th><th>${r.avg.waiting.toFixed(2)}</th><th>${r.avg.response.toFixed(2)}</th></tr>`;

  const all = ALGOS.map(a => ({ a, ...simulate(list, a, q).avg }));
  const keys = ["turnaround", "waiting", "response"];
  $("compare").innerHTML = "<tr><th>Algorithm</th><th>Avg turnaround</th><th>Avg waiting</th><th>Avg response</th></tr>" +
    all.map(x => `<tr><td>${x.a}</td>` + keys.map(k =>
      `<td class="${x[k] === Math.min(...all.map(y => y[k])) ? "best" : ""}">${x[k].toFixed(2)}</td>`).join("") + "</tr>").join("");
  $("output").hidden = false;
}

// Reveal blocks in execution order; replay on every click
$("animate").onclick = () => {
  const blocks = [...$("gantt").children];
  const times = blocks.map(el => Number(el.querySelector("b").textContent));
  const first = Number($("gantt").querySelector("span").textContent);
  const step = Math.min(0.35, 10 / (times.at(-1) - first)); // seconds per time unit
  blocks.forEach(el => el.style.animation = "none");
  void $("gantt").offsetWidth; // restart the animation
  blocks.forEach((el, i) => {
    const start = i ? times[i - 1] : first;
    el.style.animation = `reveal ${(times[i] - start) * step}s linear ${(start - first) * step}s both`;
  });
};

$("add").onclick = () => addRow();
$("run").onclick = render;
$("algo").onchange = render;
[[0, 5, 2], [1, 3, 1], [2, 8, 4], [3, 6, 3]].forEach(p => addRow(...p));
render();