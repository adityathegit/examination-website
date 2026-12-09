export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type SessionPayload = { userId: string; role: Role; };
