import type { Restaurant } from "../types";

export interface ZomatoFilters {
  query: string;
  location: string;
  cuisine: string;
  online: "all" | "yes" | "no";
  minRating: number;
}

export const defaultZomatoFilters: ZomatoFilters = {
  query: "",
  location: "all",
  cuisine: "all",
  online: "all",
  minRating: 0,
};

export function filterRestaurants(rows: Restaurant[], filters: ZomatoFilters) {
  const query = filters.query.trim().toLowerCase();
  return rows.filter((row) => {
    if (filters.location !== "all" && row.location !== filters.location) return false;
    if (filters.cuisine !== "all" && !row.cuisines.includes(filters.cuisine)) return false;
    if (filters.online === "yes" && !row.onlineOrder) return false;
    if (filters.online === "no" && row.onlineOrder) return false;
    if (row.rating < filters.minRating) return false;
    if (!query) return true;
    const haystack = `${row.name} ${row.location} ${row.cuisines.join(" ")}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

export function countBy(rows: Restaurant[], pick: (row: Restaurant) => string) {
  const map = new Map<string, number>();
  rows.forEach((row) => {
    const key = pick(row);
    map.set(key, (map.get(key) ?? 0) + 1);
  });
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function ratingBuckets(rows: Restaurant[]) {
  const buckets = [
    { name: "Below 3", value: 0 },
    { name: "3.0–3.4", value: 0 },
    { name: "3.5–3.9", value: 0 },
    { name: "4.0–4.4", value: 0 },
    { name: "4.5+", value: 0 },
  ];
  rows.forEach((row) => {
    if (row.rating < 3) buckets[0].value += 1;
    else if (row.rating < 3.5) buckets[1].value += 1;
    else if (row.rating < 4) buckets[2].value += 1;
    else if (row.rating < 4.5) buckets[3].value += 1;
    else buckets[4].value += 1;
  });
  return buckets;
}

export function costBuckets(rows: Restaurant[]) {
  const buckets = [
    { name: "Under 400", value: 0 },
    { name: "400–699", value: 0 },
    { name: "700–999", value: 0 },
    { name: "1000+", value: 0 },
  ];
  rows.forEach((row) => {
    if (row.costForTwo < 400) buckets[0].value += 1;
    else if (row.costForTwo < 700) buckets[1].value += 1;
    else if (row.costForTwo < 1000) buckets[2].value += 1;
    else buckets[3].value += 1;
  });
  return buckets;
}

export function cuisineCounts(rows: Restaurant[]) {
  const map = new Map<string, number>();
  rows.forEach((row) => {
    row.cuisines.forEach((cuisine) => {
      map.set(cuisine, (map.get(cuisine) ?? 0) + 1);
    });
  });
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function restaurantsToCsv(rows: Restaurant[]) {
  const header = ["name", "rating", "votes", "location", "cuisines", "cost_for_two", "online_order"];
  const lines = rows.map((row) =>
    [
      csvCell(row.name),
      row.rating,
      row.votes,
      csvCell(row.location),
      csvCell(row.cuisines.join("|")),
      row.costForTwo,
      row.onlineOrder ? "Yes" : "No",
    ].join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

function csvCell(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export function downloadText(filename: string, contents: string, type = "text/csv;charset=utf-8") {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function formatNumber(value: number, digits = 0) {
  return value.toLocaleString("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}
