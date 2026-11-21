import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import {
  convexEnabled,
  portalKind,
  remoteAccess,
  remotePasswordResets,
  remoteRequestPasswordReset,
  remoteResolvePasswordReset,
} from "@sra/platform/convex";
import {
  body,
  errorResponse,
  HttpError,
  originCheck,
} from "@sra/platform/service";

const requestSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9][a-z0-9_]{2,29}$/),
  })
  .strict();
const resetId = z.string().min(1).max(128);
const decisionSchema = z.discriminatedUnion("decision", [
  z
    .object({
      id: resetId,
      decision: z.literal("approve"),
      password: z.string().min(8).max(128),
      verified: z.literal(true),
    })
    .strict(),
  z.object({ id: resetId, decision: z.literal("reject") }).strict(),
]);

async function requireSuperAdmin() {
  if (!convexEnabled() || (await portalKind()) !== "superadmin")
    throw new HttpError(403, "Use the Super Admin portal.");
  const access = await remoteAccess();
  if (!access.allowed || access.role !== "superadmin")
    throw new HttpError(403, "Super Admin approval is required.");
}

export async function POST(request: Request) {
  try {
    originCheck(request, true);
    if (!convexEnabled())
      throw new HttpError(503, "Password recovery is temporarily unavailable.");
    const { username } = requestSchema.parse(await body(request));
    const result = await remoteRequestPasswordReset(username);
    if (result.unavailable)
      throw new HttpError(
        403,
        "This account is unavailable for password reset. Contact Super Admin about your access.",
      );
    if (!result.received)
      throw new HttpError(
        404,
        "No account matches that username. Check your spelling or contact Super Admin.",
      );
    return Response.json({ received: true }, { status: 202 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
  try {
    await requireSuperAdmin();
    return Response.json(await remotePasswordResets());
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    originCheck(request, true);
    await requireSuperAdmin();
    const input = decisionSchema.parse(await body(request));
    const result = await remoteResolvePasswordReset({
      id: input.id,
      decision: input.decision,
      ...(input.decision === "approve"
        ? { passwordHash: await hashPassword(input.password) }
        : {}),
    });
    return Response.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
