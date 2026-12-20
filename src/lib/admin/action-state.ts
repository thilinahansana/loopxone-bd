/** Result shape shared by every admin form action. */
export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Bumped on success so forms can remount with fresh values. */
  at?: number;
};

export const idleState: ActionState = { status: "idle" };
