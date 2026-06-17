import { resource } from "@/lib/crud";
import { objectionsCfg } from "@/lib/resources";

const { collection } = resource(objectionsCfg);
export const GET = collection.GET;
export const POST = collection.POST;
