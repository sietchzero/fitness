const storageKey = "sietch-fitness:v1";
const menu = document.querySelector("#menu");
const choices = document.querySelector("#choices");
const workoutView = document.querySelector("#workout");
const title = document.querySelector("#workout-title");
const instructions = document.querySelector("#workout-instructions");
const sample = document.querySelector("#sample");
const exercises = document.querySelector("#exercises");
const progress = document.querySelector("#progress");
const progressLabel = document.querySelector("#progress-label");
const status = document.querySelector("#status");
const reset = document.querySelector("#reset");

let workouts = [];
let saved = {};

try {
  saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
} catch {
  // The tracker can still work for the current page.
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
    status.textContent = "";
  } catch {
    status.textContent = "Progress could not be saved in this browser.";
  }
}

function updateProgress() {
  const sets = [...exercises.querySelectorAll("input")];
  const complete = sets.filter(set => set.checked).length;
  progress.max = sets.length || 1;
  progress.value = complete;
  progressLabel.textContent = `${complete} of ${sets.length} sets complete`;
  reset.disabled = complete === 0;
}

function showWorkout(workout, moveFocus) {
  const state = saved[workout.id] ??= {};
  title.textContent = workout.name;
  sample.hidden = !workout.sample;
  sample.textContent = "Sample workout";
  instructions.textContent = workout.instructions ?? "";
  instructions.hidden = !workout.instructions;
  exercises.replaceChildren();

  for (const exercise of workout.exercises) {
    const card = document.createElement("fieldset");
    const heading = document.createElement("legend");
    heading.textContent = exercise.name;
    card.append(heading);

    if (exercise.image) {
      const image = document.createElement("img");
      image.src = exercise.image;
      image.alt = "";
      image.className = "exercise-image";
      image.loading = "lazy";
      card.append(image);
    }

    const target = document.createElement("p");
    target.textContent = `${exercise.sets} ${exercise.sets === 1 ? "set" : "sets"} · ${exercise.target} per set`;
    card.append(target);

    for (let number = 1; number <= exercise.sets; number++) {
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      const key = `${exercise.id}:${number}`;
      checkbox.checked = state[key] === true;
      checkbox.addEventListener("change", () => {
        state[key] = checkbox.checked;
        save();
        updateProgress();
      });
      label.append(checkbox, `Set ${number}`);
      card.append(label);
    }
    exercises.append(card);
  }

  reset.onclick = () => {
    if (!confirm(`Reset all sets for ${workout.name}?`)) return;
    delete saved[workout.id];
    save();
    showWorkout(workout, true);
  };

  menu.hidden = true;
  workoutView.hidden = false;
  updateProgress();
  if (moveFocus) title.focus();
}

function renderRoute(moveFocus) {
  const workout = workouts.find(item => `#${item.id}` === location.hash);
  if (workout) {
    showWorkout(workout, moveFocus);
  } else {
    workoutView.hidden = true;
    menu.hidden = false;
    sample.hidden = true;
    if (moveFocus) document.querySelector("#menu-title").focus();
  }
}

document.querySelector("#back").onclick = () => { location.hash = ""; };

async function load() {
  try {
    const response = await fetch("./workouts.json");
    if (!response.ok) throw new Error("Workouts unavailable");
    const data = await response.json();
    workouts = data.workouts.map(workout => ({
      ...workout,
      sample: workout.sample ?? data.sample
    }));
    for (const workout of workouts) {
      const link = document.createElement("a");
      link.href = `#${workout.id}`;
      link.textContent = workout.name;
      if (workout.sample) {
        const sampleLabel = document.createElement("small");
        sampleLabel.textContent = "Sample";
        link.append(sampleLabel);
      }
      choices.append(link);
    }
    window.addEventListener("hashchange", () => renderRoute(true));
    renderRoute(false);
  } catch {
    status.textContent = "Could not load workouts. Reload the page to try again.";
  }
}

load();
