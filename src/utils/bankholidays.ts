import { Holiday } from "@/contexts/PlannerContext.types";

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

  const holidays: Holiday[] = [
    { date: `${year}-01-01`, name: "Újév", emoji: "🎆" },
    { date: `${year}-03-15`, name: "Nemzeti ünnep", emoji: "🇭🇺" },
    { date: addDays(easter, -2), name: "Nagypéntek", emoji: "🐰" },
    { date: addDays(easter, 1), name: "Húsvéthétfő", emoji: "🐰" },
    { date: `${year}-05-01`, name: "Munka ünnepe", emoji: "💼" },
    { date: addDays(easter, 50), name: "Pünkösdhétfő", emoji: "🕊" },
    { date: `${year}-08-20`, name: "Államalapítás ünnepe", emoji: "🎇" },
    { date: `${year}-10-23`, name: "Nemzeti ünnep", emoji: "🇭🇺" },
    { date: `${year}-11-01`, name: "Mindenszentek", emoji: "🕯️" },
    { date: `${year}-12-24`, name: "Szenteste", emoji: "🎄" },
    { date: `${year}-12-25`, name: "Karácsony", emoji: "🎄" },
    { date: `${year}-12-26`, name: "Karácsony másnapja", emoji: "🎄" },
  ];

  const result = new Map<string, Holiday>();

  // add original holidays
  for (const h of holidays) {
    result.set(h.date, h);
  }

  // add bridge days
  for (const h of holidays) {
    const date = new Date(h.date);
    const day = date.getDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

    // Tuesday → Monday
    if (day === 2) {
      const monday = addDays(date, -1);
      if (result.has(monday)) {
        continue;
      }
      result.set(monday, {
        date: monday,
        name: "Pihenőnap",
        isBridgeDay: true,
      });
    }

    // Thursday → Friday
    if (day === 4) {
      const friday = addDays(date, 1);
      if (result.has(friday)) {
        continue;
      }
      result.set(friday, {
        date: friday,
        name: "Pihenőnap",
        isBridgeDay: true,
      });
    }
  }

  return Array.from(result.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

// --- helpers ---
function addDays(date: Date, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
