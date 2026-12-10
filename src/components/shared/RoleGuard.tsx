import { getSession } from "@/lib/auth";
import type { Role } from "@/types/user";
export async function RoleGuard({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
 const session = await getSession();
 return session && allow.includes(session.role) ? <>{children}</> : null;
}