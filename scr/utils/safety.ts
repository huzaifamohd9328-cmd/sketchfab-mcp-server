import type { SketchfabModel } from "../types.js";

// Keep searches and downloads focused on ordinary, non-hazardous 3D assets.
const restrictedPattern = /\\b(weapon|firearm|gun|rifle|pistol|shotgun|knife|dagger|sword|spear|bow|crossbow|ammunition|ammo|grenade|explosive|bomb|taser|machete|switchblade)\\b/i;

export function isRestrictedSearch(input: {
  query?: string;
  tags?: string[];
  categories?: string[];
}): boolean {
  const text = [input.query ?? "", ...(input.tags ?? []), ...(input.categories ?? [])].join(" ");
  return restrictedPattern.test(text);
}

export function isRestrictedModel(model: SketchfabModel): boolean {
  const text = [
    model.name,
    ...(model.tags ?? []).map((tag) => tag.slug),
    ...(model.categories ?? []).map((category) => `${category.name} ${category.slug}`),
  ].join(" ");
  return restrictedPattern.test(text);
}
