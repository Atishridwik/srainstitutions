import {
  actor,
  originCheck,
  errorResponse,
  limit,
  audit,
  now,
} from "@sra/platform/service";
import { uploadImage } from "@sra/platform/media";
import { getDb } from "@sra/platform/db";
import { randomUUID } from "node:crypto";
import{convexEnabled,remoteWrite}from"@sra/platform/convex";
export async function POST(request: Request) {
  try {
    originCheck(request, true);
    const user = await actor(request.headers, "campus-gallery", true);
    await limit("uploads:" + user.id, 10, 60000);
    const file = await uploadImage(request);
    if(convexEnabled()){
      const saved=await remoteWrite("campus-gallery",undefined,{title:"Uploaded image",description:"",category:"Uncategorized",image:file.path,alt:"",published:false,order:0},"POST");
      return Response.json({...file,id:saved.id},{status:201});
    }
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
