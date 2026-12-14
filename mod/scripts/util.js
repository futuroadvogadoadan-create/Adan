import { world, system } from "@minecraft/server";

const PREFIX = "adan:";

export function setFlag(entity, key, value) {
  try {
    entity.setDynamicProperty(PREFIX + key, value);
  } catch (e) {}
}

export function getFlag(entity, key, fallback) {
  try {
    const v = entity.getDynamicProperty(PREFIX + key);
    return (v === undefined || v === null) ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

export function addLore(item, line) {
  try {
    const comp = item.getComponent("minecraft:item");
    if (!comp) return;
    const lore = comp.getLore ? comp.getLore() : [];
    if (!lore.includes(line)) {
      lore.push(line);
      if (comp.setLore) comp.setLore(lore);
    }
  } catch (e) {}
}

export function setItemName(item, name) {
  try {
    const comp = item.getComponent("minecraft:item");
    if (comp && comp.setName) comp.setName(name);
  } catch (e) {}
}

export function showAction(player, text) {
  try {
    player.onScreenDisplay.setActionBar(text);
  } catch (e) {}
}

export function log(msg) {
  try { console.warn("[ADAN] " + msg); } catch (e) {}
}

export { world, system };
