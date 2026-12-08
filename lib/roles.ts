// Role names stored in `User.role`. Everyone else (Better Auth's default is
// "user") is an ordinary account.

export const ADMIN = "admin";
/** May only see and approve bank transfers (app/(staff)). */
export const PAYMENTS_APPROVER = "payments";

export function canApprovePayments(role: string | null | undefined): boolean {
  return role === ADMIN || role === PAYMENTS_APPROVER;
}
