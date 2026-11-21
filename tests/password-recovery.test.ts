import authTest from "@convex-dev/better-auth/test";
import { convexTest } from "convex-test";
import { afterEach, expect, it, vi } from "vitest";
import { api } from "../convex/_generated/api";
import schema from "../convex/schema";

const modules = import.meta.glob("../convex/**/*.{ts,js}");
const gatewaySecret = "test-only-gateway-secret-for-password-recovery";
const clientKey = "a".repeat(64);

afterEach(() => vi.unstubAllEnvs());

it("queues a registered account across portals despite a saturated username lookup limit", async () => {
  vi.stubEnv("ENQUIRY_GATEWAY_SECRET", gatewaySecret);
  vi.stubEnv(
    "BETTER_AUTH_SECRET",
    "test-only-secret-for-the-better-auth-component",
  );
  const t = convexTest(schema, modules);
  authTest.register(t);
  const accountId = await t.run(async (ctx) => {
    const now = Date.now();
    await ctx.db.insert("rateLimits", {
      key: `password-reset:lookup:littlebuds:${clientKey}`,
      hits: 12,
      expires: now + 60_000,
    });
    return ctx.db.insert("accountAccess", {
      username: "test_staff",
      userId: "fixture-staff",
      role: "admin",
      school: "international",
      status: "approved",
      createdAt: now,
      updatedAt: now,
    });
  });
  const input = { username: "test_staff", gatewaySecret, clientKey };
  await expect(
    t.mutation(api.access.requestPasswordReset, {
      ...input,
      school: "littlebuds",
    }),
  ).resolves.toEqual({ received: true });
  await expect(
    t.mutation(api.access.requestPasswordReset, input),
  ).resolves.toEqual({ received: true });
  const requests = await t.run((ctx) =>
    ctx.db.query("passwordResetRequests").collect(),
  );
  expect(requests).toHaveLength(1);
  expect(requests[0].accountId).toBe(accountId);
});

it("keeps a waitlisted account on the waitlist when it requests recovery", async () => {
  vi.stubEnv("ENQUIRY_GATEWAY_SECRET", gatewaySecret);
  const t = convexTest(schema, modules);
  const accountId = await t.run((ctx) =>
    ctx.db.insert("accountAccess", {
      username: "test_pending",
      userId: "fixture-pending",
      role: "admin",
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }),
  );
  await expect(
    t.mutation(api.access.requestPasswordReset, {
      username: "test_pending",
      gatewaySecret,
      clientKey,
    }),
  ).resolves.toEqual({ received: true });
  expect((await t.run((ctx) => ctx.db.get(accountId)))?.status).toBe("pending");
});
