export type LevelConfig = {
  level: number;
  name: string;
  target: number;
  timeLimit: number; // seconds
  fallSeconds: number; // time for a bubble to reach the danger line
  minActive: number;
  maxActive: number;
  card: boolean; // wide text card instead of a circle
};

const L1 = ["APPLE","BOOK","WATER","SCHOOL","TRAIN","CAT","SUN","TREE","FISH","MILK","BALL","HAT","DOG","CAKE","RAIN","STAR","BIRD","DOOR","PEN","CUP"];
const L2 = ["COMPUTER","WINDOW","GARDEN","FRIEND","TRAVEL","PICTURE","KITCHEN","MONKEY","PLANET","ORANGE","BRIDGE","CASTLE","JUNGLE","ROCKET","SILVER","PENCIL","SUMMER","FOREST","MARKET","DRAGON"];
const L3 = ["GOOD MORNING","NEVER GIVE UP","KEEP MOVING FORWARD","LEARN EVERY DAY","STAY HAPPY","WORK HARD","DREAM BIG","BE KIND","THINK FAST","HAVE FUN TODAY","TRY AGAIN","SMILE MORE","READ BOOKS","STAY STRONG","DO YOUR BEST","PLAY FAIR"];
const L4 = ["PRACTICE MAKES YOU BETTER","SUCCESS REQUIRES DAILY EFFORT","NEVER STOP LEARNING NEW THINGS","SMALL STEPS LEAD TO BIG RESULTS","FOCUS ON WHAT MATTERS MOST","EVERY DAY IS A FRESH START","BELIEVE IN YOUR OWN STRENGTH","KEEP YOUR EYES ON THE GOAL","HARD WORK BEATS RAW TALENT","TYPE FAST BUT STAY ACCURATE"];
const L5 = ["PRACTICE EVERY DAY TO IMPROVE YOUR TYPING SPEED.","SUCCESS COMES FROM HARD WORK AND CONSISTENT PRACTICE.","KEEP LEARNING NEW THINGS AND NEVER GIVE UP.","A CALM MIND HELPS YOU TYPE FASTER AND BETTER.","GREAT THINGS NEVER COME FROM STAYING IN COMFORT ZONES.","THE BEST WAY TO PREDICT THE FUTURE IS TO CREATE IT.","EVERY EXPERT WAS ONCE A BEGINNER WHO KEPT ON TRYING.","YOUR FINGERS WILL REMEMBER WHAT YOUR MIND PRACTICES DAILY."];
const EXPERT = ["PERSEVERANCE TRANSFORMS ORDINARY EFFORT INTO EXTRAORDINARY ACHIEVEMENT OVER TIME.","CURIOSITY IS THE ENGINE OF DISCOVERY AND THE FOUNDATION OF MEANINGFUL INNOVATION.","METICULOUS PREPARATION OFTEN DISTINGUISHES EXCEPTIONAL PERFORMANCE FROM MEDIOCRE RESULTS.","ARTICULATE COMMUNICATION REQUIRES CLARITY, PRECISION, AND GENUINE EMPATHY FOR YOUR AUDIENCE.","SUSTAINABLE PROGRESS EMERGES FROM CONSISTENT HABITS RATHER THAN OCCASIONAL BURSTS OF MOTIVATION.","SOPHISTICATED ALGORITHMS CAN PROCESS ENORMOUS QUANTITIES OF INFORMATION IN MERE MILLISECONDS.","RESILIENCE IS CULTIVATED THROUGH ADVERSITY, REFLECTION, AND THE COURAGE TO BEGIN AGAIN."];

export function getLevel(level: number): LevelConfig {
  switch (level) {
    case 1: return { level, name: "Beginner", target: 8, timeLimit: 10, fallSeconds: 7, minActive: 3, maxActive: 5, card: false };
    case 2: return { level, name: "Easy", target: 12, timeLimit: 15, fallSeconds: 6, minActive: 4, maxActive: 6, card: false };
    case 3: return { level, name: "Medium", target: 15, timeLimit: 30, fallSeconds: 7, minActive: 4, maxActive: 7, card: false };
    case 4: return { level, name: "Hard", target: 12, timeLimit: 60, fallSeconds: 9, minActive: 3, maxActive: 5, card: true };
    case 5: return { level, name: "Very Hard", target: 10, timeLimit: 120, fallSeconds: 16, minActive: 2, maxActive: 4, card: true };
    default: {
      const extra = level - 6;
      return { level, name: "Expert", target: 8 + Math.min(extra, 6), timeLimit: 150 + extra * 20, fallSeconds: Math.max(14, 24 - extra), minActive: 2, maxActive: Math.min(3 + Math.floor(extra / 2), 6), card: true };
    }
  }
}

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] as T; }

export function randomText(level: number): string {
  if (level === 1) return pick(L1);
  if (level === 2) return pick(L2);
  if (level === 3) return pick(L3);
  if (level === 4) return pick(L4);
  if (level === 5) return pick(L5);
  // Expert: from level 8 upward, combine two sentences into a short paragraph
  if (level >= 8) { const a = pick(EXPERT); let b = pick(EXPERT); if (b === a) b = pick(EXPERT); return `${a} ${b}`; }
  return pick(EXPERT);
}

/** Trims accidental outer spaces, keeps inner spacing, ignores case. */
export function normalize(s: string): string { return s.trim().toUpperCase(); }

export function matches(typed: string, text: string): boolean {
  return normalize(typed) !== "" && normalize(typed) === normalize(text);
}

/** True when what's typed so far could still become one of the texts. */
export function isPrefixOfAny(typed: string, texts: string[]): boolean {
  const t = typed.replace(/^\s+/, "").toUpperCase();
  if (t === "") return true;
  return texts.some((x) => x.toUpperCase().startsWith(t) || normalize(t) === x.toUpperCase());
}

export type Rating = { stars: number; category: string; comment: string };

export function accuracy(correct: number, missed: number, wrong: number): number {
  const total = correct + missed + wrong;
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export function rate(acc: number): Rating {
  if (acc >= 90) return { stars: 5, category: "EXCELLENT!", comment: "Amazing! Your typing accuracy is excellent. Keep going!" };
  if (acc >= 80) return { stars: 4, category: "VERY GOOD!", comment: "Great job! You're typing with strong accuracy." };
  if (acc >= 70) return { stars: 3, category: "GOOD!", comment: "Nice work! A little more practice will push you higher." };
  if (acc >= 60) return { stars: 2, category: "FAIR", comment: "Not bad! Focus on accuracy before speed." };
  return { stars: 1, category: "KEEP PRACTICING", comment: "Don't give up! Practice makes perfect." };
}

/** WPM using the standard 5 characters = 1 word. */
export function wpm(chars: number, seconds: number): number {
  if (seconds <= 0) return 0;
  return Math.round(chars / 5 / (seconds / 60));
}

export const LOGIN_REQUIRED_FROM = 3;

// ---- local progress ----
export type Progress = { unlocked: number; best: number; stars: Record<string, number> };
const KEY = "bubble-typing-progress";
export function loadProgress(): Progress {
  try { const p = JSON.parse(localStorage.getItem(KEY) ?? "") as Progress; if (p && typeof p.unlocked === "number") return p; } catch { /* empty */ }
  return { unlocked: 1, best: 0, stars: {} };
}
export function saveProgress(p: Progress) { localStorage.setItem(KEY, JSON.stringify(p)); }
