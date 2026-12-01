# Sietch Fitness

A mobile workout checklist with two illustrated home workouts and sample Gym and Treadmill workouts. Sets are saved in this browser. Resetting a workout clears its sets.

## Edit the workouts

Edit `workouts.json`. Each exercise has a name, set count, and target per set. Targets can use reps, time, or distance. You can add an optional image using a path relative to `index.html`. Use unique workout IDs and unique exercise IDs within each workout. Keep IDs stable to retain saved sets, or change an ID when replacing a routine. Set a workout’s `sample` field to `true` to label it as a sample. Use the optional `instructions` field for workout-level notes.

## Run locally

From the project directory, run `python3 -m http.server 8000` and open `http://localhost:8000/`. The page loads the workout JSON over HTTP.

## GitHub Pages

Publish from the root of the `main` branch under Settings → Pages.
