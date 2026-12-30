import type { DailyPlanItem, StudySlot, Topic } from "@/types";
import { addDaysLocal, generateId, toLocalDateKey } from "./utils";

const DAY_THEMES: Record<number, string> = {
  1: "New Concepts",
  2: "Implementation",
  3: "Advanced Concepts",
  4: "Real-World Integration",
  5: "Testing & Optimization",
  6: "Project Development",
  0: "Revision & Research Papers",
};

export function getDayTheme(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return DAY_THEMES[day] ?? "Focused Study";
}

function parseSlotMinutes(slot: StudySlot): number {
  const [sh, sm] = slot.startTime.split(":").map(Number);
  const [eh, em] = slot.endTime.split(":").map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : 30;
}

/**
 * Generates an automatic 365-day learning schedule distributing unfinished topics
 * across available daily study slots while respecting holidays, prerequisites, and weekly themes.
 */
export function generate365DayPlan(options: {
  topics: Topic[];
  studySlots: StudySlot[];
  startDate: string;
  durationDays: number;
  holidays: string[];
  existingPlans?: DailyPlanItem[];
}): {
  plans: DailyPlanItem[];
  totalRequiredMinutes: number;
  totalAvailableMinutes: number;
  extraMinutesNeeded: number;
  recommendedExtendedDays: number;
} {
  const { topics, studySlots, startDate, durationDays, holidays, existingPlans = [] } = options;
  const holidaySet = new Set(holidays);

  // Preserve completed plan items from the past
  const preservedCompleted = existingPlans.filter((p) => p.status === "Completed");
  const preservedTopicIds = new Set(
    preservedCompleted.map((p) => p.topicId).filter(Boolean) as string[]
  );

  // Active incomplete topics sorted by phase & order
  const queue = topics
    .filter(
      (t) =>
        t.status !== "Completed" &&
        t.status !== "Skipped" &&
        !preservedTopicIds.has(t.id)
    )
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const totalRequiredMinutes = queue.reduce(
    (sum, t) => sum + Math.max(15, t.estimatedMinutes - t.actualMinutes),
    0
  );

  const dailySlotMinutes =
    studySlots.reduce((sum, s) => sum + parseSlotMinutes(s), 0) || 180;

  let activeStudyDays = 0;
  for (let d = 0; d < durationDays; d++) {
    const dateKey = addDaysLocal(startDate, d);
    if (!holidaySet.has(dateKey)) activeStudyDays++;
  }

  const totalAvailableMinutes = activeStudyDays * dailySlotMinutes;
  const extraMinutesNeeded = Math.max(0, totalRequiredMinutes - totalAvailableMinutes);
  const recommendedExtendedDays =
    extraMinutesNeeded > 0 ? Math.ceil(extraMinutesNeeded / dailySlotMinutes) : 0;

  const plans: DailyPlanItem[] = [...preservedCompleted];
  let topicCursor = 0;
  let remainingInCurrentTopic =
    queue[0] ? Math.max(15, queue[0].estimatedMinutes - queue[0].actualMinutes) : 0;

  const totalDaysToSchedule = durationDays + Math.min(recommendedExtendedDays, 180);

  for (let d = 0; d < totalDaysToSchedule && topicCursor < queue.length; d++) {
    const dateKey = addDaysLocal(startDate, d);
    if (holidaySet.has(dateKey)) continue;
    const dayTheme = getDayTheme(dateKey);
    const [y, m, day] = dateKey.split("-").map(Number);
    const weekday = new Date(y, m - 1, day).getDay();

    for (const slot of studySlots) {
      const slotMins = parseSlotMinutes(slot);

      // On Saturday project slot or Sunday revision slot, assign theme slot without consuming concept queue unnecessarily
      if (weekday === 6 && slot.focusArea === "Project") {
        plans.push({
          id: generateId("plan"),
          date: dateKey,
          topicId: queue[topicCursor]?.id ?? null,
          slotId: slot.id,
          slotLabel: slot.label,
          startTime: slot.startTime,
          endTime: slot.endTime,
          plannedMinutes: slotMins,
          status: "Scheduled",
          dayTheme,
        });
        continue;
      }

      if (weekday === 0 && slot.focusArea === "Revision") {
        plans.push({
          id: generateId("plan"),
          date: dateKey,
          topicId: null,
          slotId: slot.id,
          slotLabel: "Weekly Revision & Research Papers",
          startTime: slot.startTime,
          endTime: slot.endTime,
          plannedMinutes: slotMins,
          status: "Scheduled",
          dayTheme,
        });
        continue;
      }

      if (topicCursor >= queue.length) break;

      const currentTopic = queue[topicCursor];
      plans.push({
        id: generateId("plan"),
        date: dateKey,
        topicId: currentTopic.id,
        slotId: slot.id,
        slotLabel: slot.label,
        startTime: slot.startTime,
        endTime: slot.endTime,
        plannedMinutes: Math.min(slotMins, remainingInCurrentTopic),
        status: "Scheduled",
        dayTheme,
      });

      remainingInCurrentTopic -= slotMins;
      if (remainingInCurrentTopic <= 0) {
        topicCursor++;
        remainingInCurrentTopic =
          queue[topicCursor]
            ? Math.max(
                15,
                queue[topicCursor].estimatedMinutes - queue[topicCursor].actualMinutes
              )
            : 0;
      }
    }
  }

  return {
    plans,
    totalRequiredMinutes,
    totalAvailableMinutes,
    extraMinutesNeeded,
    recommendedExtendedDays,
  };
}

/**
 * Marks past uncompleted scheduled items as Overdue and smoothly redistributes them
 * across future available days without overloading tomorrow.
 */
export function rescheduleOverduePlans(
  plans: DailyPlanItem[],
  dailyTargetMinutes: number,
  holidays: string[],
  todayKey: string = toLocalDateKey()
): DailyPlanItem[] {
  const holidaySet = new Set(holidays);
  const overdueItems = plans.filter(
    (p) => p.date < todayKey && (p.status === "Scheduled" || p.status === "Overdue")
  );
  if (overdueItems.length === 0) return plans;

  const updated = plans.map((p) => {
    if (p.date < todayKey && p.status === "Scheduled") {
      return { ...p, status: "Overdue" as const };
    }
    return p;
  });

  // Compute daily planned load from today onward
  const loadByDate = new Map<string, number>();
  for (const p of updated) {
    if (p.date >= todayKey && p.status === "Scheduled") {
      loadByDate.set(p.date, (loadByDate.get(p.date) ?? 0) + p.plannedMinutes);
    }
  }

  // Spread overdue items into future days that have headroom (<= dailyTargetMinutes + 30)
  let dayOffset = 0;
  for (const item of overdueItems) {
    while (dayOffset < 365) {
      const candidate = addDaysLocal(todayKey, dayOffset);
      if (holidaySet.has(candidate)) {
        dayOffset++;
        continue;
      }
      const currentLoad = loadByDate.get(candidate) ?? 0;
      if (currentLoad + item.plannedMinutes <= dailyTargetMinutes + 30) {
        loadByDate.set(candidate, currentLoad + item.plannedMinutes);
        updated.push({
          ...item,
          id: generateId("plan"),
          date: candidate,
          status: "Scheduled",
          dayTheme: `${getDayTheme(candidate)} (Catch-up)`,
        });
        break;
      }
      dayOffset++;
    }
  }

  // Mark original overdue items as Rescheduled
  return updated.map((p) =>
    p.date < todayKey && p.status === "Overdue" ? { ...p, status: "Rescheduled" } : p
  );
}
