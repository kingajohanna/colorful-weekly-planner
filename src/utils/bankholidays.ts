import { Holiday } from "@/contexts/PlannerContext.types";
import { addDays, format, getDay, parseISO } from "date-fns";

export function getHungarianHolidays(year: number): Holiday[] {
  // --- Easter calculation (Gregorian) ---
  function getEasterSunday(y: number): Date {
    const a = y % 19;
    const b = Math.floor(y / 100);
    const c = y % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }

  const easter = getEasterSunday(year);

  const toIso = (date: Date) => format(date, "yyyy-MM-dd");
  const fixed = (month: number, day: number) =>
    toIso(new Date(year, month - 1, day));

  console.log("easter friday", toIso(addDays(easter, -2)));
  console.log("Easter", easter);
  console.log("Easter monday", toIso(addDays(easter, 1)));

  const holidays: Holiday[] = [
    { date: fixed(1, 1), name: "Újév", emoji: "🎆" },
    { date: fixed(3, 15), name: "Nemzeti ünnep", emoji: "🇭🇺" },
    { date: toIso(addDays(easter, -2)), name: "Nagypéntek", emoji: "🐰" },
    { date: toIso(easter), name: "Húsvét vasárnap", emoji: "🐰" },
    { date: toIso(addDays(easter, 1)), name: "Húsvéthétfő", emoji: "🐰" },
    { date: fixed(5, 1), name: "Munka ünnepe", emoji: "💼" },
    { date: toIso(addDays(easter, 50)), name: "Pünkösdhétfő", emoji: "🕊" },
    { date: fixed(8, 20), name: "Államalapítás ünnepe", emoji: "🎇" },
    { date: fixed(10, 23), name: "Nemzeti ünnep", emoji: "🇭🇺" },
    { date: fixed(11, 1), name: "Mindenszentek", emoji: "🕯️" },
    { date: fixed(12, 24), name: "Szenteste", emoji: "🎄" },
    { date: fixed(12, 25), name: "Karácsony", emoji: "🎄" },
    { date: fixed(12, 26), name: "Karácsony másnapja", emoji: "🎄" },
  ];

  const result = new Map<string, Holiday>();

  // add original holidays
  for (const h of holidays) {
    result.set(h.date, h);
  }

  // add bridge days
  for (const h of holidays) {
    const date = parseISO(h.date);
    const day = getDay(date); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

    // Tuesday → Monday
    if (day === 2) {
      const monday = addDays(date, -1);
      const mondayKey = toIso(monday);
      if (result.has(mondayKey)) {
        continue;
      }
      result.set(mondayKey, {
        date: mondayKey,
        name: "Pihenőnap",
        isBridgeDay: true,
      });
    }

    // Thursday → Friday
    if (day === 4) {
      const friday = addDays(date, 1);
      const fridayKey = toIso(friday);
      if (result.has(fridayKey)) {
        continue;
      }
      result.set(fridayKey, {
        date: fridayKey,
        name: "Pihenőnap",
        isBridgeDay: true,
      });
    }
  }

  return Array.from(result.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}
