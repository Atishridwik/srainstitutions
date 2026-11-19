import {
  actor,
  originCheck,
  errorResponse,
  limit,
  audit,
  now,
} from "@sra/platform/service";
import { uploadImage, cloudinaryMediaList, removeCloudinaryImage } from "@sra/platform/media";
import { getDb } from "@sra/platform/db";
import { randomUUID } from "node:crypto";
import {convexEnabled} from "@sra/platform/convex";
export async function POST(request: Request) {
  try {
    originCheck(request, true);
    const user = await actor(request.headers, "campus-gallery", true);
    await limit("uploads:" + user.id, 10, 60000);
    const file = await uploadImage(request);
    if(convexEnabled()) return Response.json(file,{status:201});
    const id = randomUUID();
    await getDb()
      .transaction()
      .execute(async (tx) => {
        await tx
          .insertInto("resources")
          .values({
            id,
            module: "campus-gallery",
            data: JSON.stringify({
              title: "Uploaded image",
              description: "",
              category: "Uncategorized",
              image: file.path,
              alt: "",
              published: false,
              order: 0,
            }),
            ownerId: null,
            enquiryId: null,
            dueAt: null,
            status: "Active",
            createdAt: now(),
            updatedAt: now(),
            deletedAt: null,
          })
          .execute();
        await audit(tx, user.id, "upload", "campus-gallery", id);
      });
    return Response.json({ ...file, id }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function GET(request: Request) {
  try {
    await actor(request.headers, "campus-gallery");
    return Response.json(convexEnabled() ? await cloudinaryMediaList() : []);
  } catch (error) { return errorResponse(error); }
}

export async function DELETE(request: Request) {
  try {
    originCheck(request, true);
    const user = await actor(request.headers, "campus-gallery", true);
    await limit("delete-image:" + user.id, 10, 60000);
    await removeCloudinaryImage(new URL(request.url).searchParams.get("name") || "");
    return Response.json({deleted: true});
  } catch (error) { return errorResponse(error); }
}
