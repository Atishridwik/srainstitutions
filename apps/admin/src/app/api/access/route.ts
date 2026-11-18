import { remoteAccess, remoteAccounts, remoteReview, convexEnabled, portalKind } from "@sra/platform/convex";
import { body, originCheck, errorResponse, HttpError } from "@sra/platform/service";
export async function GET(request:Request){try{if(!convexEnabled())throw new HttpError(503,"Shared account access is not configured.");return Response.json(new URL(request.url).searchParams.has("accounts")?await remoteAccounts():await remoteAccess())}catch(error){return errorResponse(error)}}
export async function POST(request:Request){try{originCheck(request,true);if(!convexEnabled()||(await portalKind())!=="superadmin")throw new HttpError(403,"Use the Super Admin portal.");return Response.json(await remoteReview(await body(request)))}catch(error){return errorResponse(error)}}
