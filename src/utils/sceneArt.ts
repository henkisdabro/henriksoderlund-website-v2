/** One stop on a SceneArt route, and the window title shown while it is open. */
export interface Scene {
  app: string;
  note: string;
  step: string;
  /** Path on a 14 x 14 grid. */
  icon: string;
}

const SCENES = 6;
const SCENE_SECONDS = 4.5;
const LOOP_SECONDS = SCENES * SCENE_SECONDS; // the CSS in SceneArt carries the same 27s

// A negative delay starts an animation part-way through its loop, so every
// scene's keyframes can be written as if that scene came first.
// The still scene is the one shown when nothing moves (reduced motion).
export const sceneAttrs = (i: number, still = false) => ({
  class: `ba-scene${still ? ' ba-scene--still' : ''}`,
  style: `--ba-delay: ${i * SCENE_SECONDS - LOOP_SECONDS}s`,
});
