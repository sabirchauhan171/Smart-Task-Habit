const taskStore = [];
let activeFilter = "all";

class TaskObj {
  constructor({ title, desc, cat, date, status }) {
    this.id = TaskObj.uid();
    this.title = title;
    this.desc = desc;
    this.cat = cat;
    this.date = date ? new Date(date) : null;
    this.status = status || "Pending";
  }
  static uid() { TaskObj._id = (TaskObj._id || 0) + 1; return TaskObj._id; }
  currentStatus() {
    if (this.status === "Completed") return "Completed";
    if (this.date && this.date < new Date()) return "Overdue";
    return "Pending";
  }
}

function showPopup(msg) {
  document.getElementById("popup").classList.replace("hidden","flex");
  document.getElementById("popupMsg").innerText = msg;
  setTimeout(() => closePopup(), 1800);
}
function closePopup() {
  document.getElementById("popup").classList.replace("flex","hidden");
}

function createTask(e) {
  e.preventDefault();
  const title = getVal("taskTitle"), desc = getVal("taskDesc"), cat = getVal("taskCat"),
        date = getVal("taskDate"), status = getVal("taskStatus");

  if (!title || !desc || !cat || !date) return showPopup("Please fill all fields!");

  taskStore.push(new TaskObj({ title, desc, cat, date, status }));
  ["taskTitle","taskDesc","taskCat","taskDate"].forEach(id => document.getElementById(id).value = "");
  showPopup("Task added!");
  drawTasks();
}

const getVal = id => document.getElementById(id).value;

function refreshStats() {
  const counts = { Completed:0, Pending:0, Overdue:0 };
  taskStore.forEach(t => counts[t.currentStatus()]++);
  document.getElementById("countAll").innerText = taskStore.length;
  document.getElementById("countDone").innerText = counts.Completed;
  document.getElementById("countPending").innerText = counts.Pending;
  document.getElementById("countOverdue").innerText = counts.Overdue;
}

function drawTasks() {
  const query = getVal("searchBar").toLowerCase();
  const box = document.getElementById("taskList");
  box.innerHTML = "";

  const filtered = taskStore.filter(t => {
    const s = t.currentStatus().toLowerCase();
    return (activeFilter==="all" || s===activeFilter) &&
      [t.title,t.desc,t.cat].some(x => x.toLowerCase().includes(query));
  });

  if (!filtered.length) return box.innerHTML = `<div class="text-center text-gray-500 py-10">No tasks found!</div>`;

  filtered.forEach(t => {
    const s = t.currentStatus();
    const clr = s==="Completed"?"text-green-600":s==="Overdue"?"text-red-600":"text-gray-500";
    box.innerHTML += `
      <div class="flex justify-between bg-white rounded-md p-3 shadow-sm">
        <div class="w-10/12">
          <div class="text-sm text-gray-500">${t.date ? t.date.toLocaleDateString() : "-"}</div>
          <div class="font-semibold text-gray-800">${t.title}</div>
          <div class="text-sm font-medium ${clr}">Status: ${s}</div>
          <div class="text-sm text-gray-600">${t.desc}</div>
          <div class="text-xs text-slate-500">${t.cat}</div>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="markDone(${t.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded-full">
            <i class="fa fa-check"></i>
          </button>
          <button onclick="removeTask(${t.id})" class="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-full">
            <i class="fa fa-trash"></i>
          </button>
        </div>
      </div>`;
  });

  refreshStats();
}

function markDone(id) {
  const t = taskStore.find(x => x.id===id);
  if (t) t.status = "Completed";
  drawTasks();
}
function removeTask(id) {
  const i = taskStore.findIndex(x => x.id===id);
  if (i>-1) taskStore.splice(i,1);
  drawTasks();
}

function switchTab(el) {
  activeFilter = el.dataset.filter;
  document.querySelectorAll(".stat-btn").forEach(b => b.classList.remove("ring-2","ring-yellow-400","bg-yellow-100"));
  el.classList.add("ring-2","ring-yellow-400","bg-yellow-100");
  drawTasks();
}