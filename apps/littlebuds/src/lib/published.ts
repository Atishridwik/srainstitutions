import { cache } from "react";
import { convexEnabled, remoteSnapshot } from "@sra/platform/convex";
import type { HeroCopy } from "@sra/platform/website-media";

type LittleBudsContent = { hero: HeroCopy; searchUpdatedAt?: string };

export const publishedLittleBuds = cache(async () =>
  convexEnabled() ? remoteSnapshot<LittleBudsContent>().catch(() => null) : null,
);
