"use client";

import { useEffect, useState } from "react";
import {
  loadBangladeshDistricts,
  type BangladeshDistrict,
} from "@/lib/locations";

/**
 * Renders the shared district/upazila datalists for a location form.
 * Suggestions come from the server's Bangladesh reference dataset, but the
 * inputs stay free text so city areas (for example Dhanmondi) still work.
 * The upazila list narrows to the district currently typed in the form.
 */
export function LocationDatalists({
  district,
  districtListId = "lifeline-districts",
  upazilaListId = "lifeline-upazilas",
}: {
  district?: string;
  districtListId?: string;
  upazilaListId?: string;
}) {
  const [districts, setDistricts] = useState<BangladeshDistrict[]>([]);

  useEffect(() => {
    let active = true;
    void loadBangladeshDistricts().then((data) => {
      if (active) setDistricts(data);
    });
    return () => {
      active = false;
    };
  }, []);

  if (districts.length === 0) return null;

  const normalizedDistrict = district?.trim().toLowerCase() ?? "";
  const matched = normalizedDistrict
    ? districts.find((entry) => entry.name.toLowerCase() === normalizedDistrict)
    : undefined;
  // Upazila names repeat across districts (Kaliganj, Pirganj, ...), so each
  // option key includes its district to stay unique when the list is flat.
  const upazilaOptions = matched
    ? matched.upazilas.map((upazila) => ({ key: `${matched.name}-${upazila}`, upazila }))
    : districts.flatMap((entry) =>
        entry.upazilas.map((upazila) => ({ key: `${entry.name}-${upazila}`, upazila })),
      );

  return (
    <>
      <datalist id={districtListId}>
        {districts.map((entry) => (
          <option key={entry.name} value={entry.name} />
        ))}
      </datalist>
      <datalist id={upazilaListId}>
        {upazilaOptions.map((option) => (
          <option key={option.key} value={option.upazila} />
        ))}
      </datalist>
    </>
  );
}
