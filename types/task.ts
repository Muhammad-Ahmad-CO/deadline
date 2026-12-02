export const SUBJECTS = ["Assignment", "Exam", "Project", "Personal"] as const;

export const PRIORITIES = ["Low", "Medium", "High"] as const;

export type Subject = (typeof SUBJECTS)[number];
export type Priority = (typeof PRIORITIES)[number];

export type GhostStage =
  "dormant" | "whispering" | "appearing" | "haunting" | "overdue" | "exorcised";

export interface Task {
  id: string;
  title: string;
  subject: Subject;
  deadline: string;
  priority: Priority;
  note: string;
  createdAt: string;
  completedAt: string | null;
  xpAwarded: number;
}

export type TaskDraft = Pick<
  Task,
  "title" | "subject" | "deadline" | "priority" | "note"
>;
