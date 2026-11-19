import { cache } from "react";
import { getSnapshot } from "@sra/platform/service";

export const publishedSchool = cache(getSnapshot);
