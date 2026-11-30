export type QueueRow = {
  id: string;
  number: number;
  doctorId: string;
  clinicId: string;
  status: string;
  priority?: boolean;
};

const waitingStatuses = ["waiting", "almost", "called"];

export function queueView<T extends QueueRow>(ownTokens: T[], context: T[], avgMinutes = new Map<string, number>()) {
  return ownTokens.map((token) => {
    const doctorQueue = context.filter((item) => item.doctorId === token.doctorId && item.clinicId === token.clinicId);
    const waiting = doctorQueue
      .filter((item) => waitingStatuses.includes(item.status))
      .sort((a, b) => Number(b.priority) - Number(a.priority) || a.number - b.number);
    const serving = doctorQueue.filter((item) => item.status === "serving");
    const position = waiting.findIndex((item) => item.id === token.id);
    const isWaiting = waitingStatuses.includes(token.status);
    const patientsAhead = isWaiting && position >= 0 ? serving.length + position : 0;
    const minutes = avgMinutes.get(token.doctorId) ?? 10;
    return {
      ...token,
      patientsAhead,
      estimatedWaitMinutes: isWaiting ? patientsAhead * minutes : 0,
      nowServing: serving.length ? Math.min(...serving.map((item) => item.number)) : null,
    };
  });
}
