import "./project-data.js";
import { bindExercises } from "./exercises.js";

// Register with Construct in the same module graph as the exported bootstrap.
import "./main.js";

const tileGames = new Set([
  "Игра_А", "Игра_И", "Игра_О", "Игра_У", "Игра_Ф", "Игра_Х", "Игра_Э"
]);

window.runOnStartup(runtime => {
  bindExercises(runtime);
  runtime.addEventListener("afteranylayoutstart", () => {
    if (!tileGames.has(runtime.layout.name)) return;

    // The seven layouts resize the same global array to ten slots on entry.
    // Resizing preserves old letters. Reset the slots as the replay button does.
    const slots = runtime.objects.Array.getFirstInstance();
    for (let x = 0; x < slots.width; x++) slots.setAt(0, x);
  });
});
