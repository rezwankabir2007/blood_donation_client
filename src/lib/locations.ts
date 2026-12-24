import { api } from "@/lib/api";

export interface BangladeshDistrict {
  name: string;
  upazilas: string[];
}

function isBangladeshDistrict(value: unknown): value is BangladeshDistrict {
  return (
    value !== null &&
    typeof value === "object" &&
    "name" in value &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    "upazilas" in value &&
    Array.isArray(value.upazilas) &&
    value.upazilas.every(
      (entry) => typeof entry === "string" && entry.trim().length > 0,
    )
  );
}

let districtsPromise: Promise<BangladeshDistrict[]> | null = null;

/**
 * Loads the Bangladesh district/upazila reference data once and caches it.
 * If the endpoint is unavailable the forms degrade to plain text inputs.
 */
export function loadBangladeshDistricts(): Promise<BangladeshDistrict[]> {
  if (!districtsPromise) {
    districtsPromise = api
      .get<{ districts?: unknown }>("/locations")
      .then((response) => {
        const districts = response.data?.districts;
        if (!Array.isArray(districts)) return [];
        return districts.filter(isBangladeshDistrict);
      })
      .catch(() => {
        // Allow a later interaction to retry after a transient failure.
        districtsPromise = null;
        return [] as BangladeshDistrict[];
      });
  }
  return districtsPromise;
}
