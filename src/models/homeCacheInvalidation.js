import { invalidateHomeCache } from "@/lib/home-cache";

function tryInvalidate() {
  invalidateHomeCache().catch((error) => {
    console.error("Failed to invalidate home cache", error);
  });
}

export function attachHomeCacheInvalidation(schema) {
  schema.post("save", tryInvalidate);
  schema.post("insertMany", tryInvalidate);
  schema.post("findOneAndUpdate", tryInvalidate);
  schema.post("findOneAndDelete", tryInvalidate);
  schema.post("deleteOne", { document: true, query: false }, tryInvalidate);
  schema.post("deleteOne", { document: false, query: true }, tryInvalidate);
  schema.post("deleteMany", tryInvalidate);
  schema.post("updateOne", { document: false, query: true }, tryInvalidate);
}
