import { world, system } from "@minecraft/server";
import { setFlag, getFlag, log } from "./util.js";

const active = new Map();

function classify(e) {
  const id = e.typeId;
  if (
    id.includes("zombie") || id.includes("husk") || id.includes("drowned") ||
    id.includes("player") || id.includes("villager") || id.includes("pillager") ||
    id.includes("vindicator") || id.includes("piglin") || id.includes("cow") ||
    id.includes("pig") || id.includes("sheep") || id.includes("chicken") ||
    id.includes("horse") || id.includes("wolf") || id.includes("cat") ||
    id.includes("fox") || id.includes("rabbit")
  ) return "blood";
  if (id.includes("skeleton") || id.includes("stray") || id.includes("blaze") || id.includes("wither")) return "corrode";
  if (id.includes("enderman")) return "corrode_weak";
  if (id.includes("slime") || id.includes("magma")) return "corrode_strong";
  return "neutral";
}

function hasThorns(player) {
  try {
    const eq = player.getComponent("minecraft:equippable");
    if (!eq) return false;
    const slots = ["Head", "Chest", "Legs", "Feet", "Offhand"];
    for (const s of slots) {
      const item = eq.getEquipment(s);
      if (!item) continue;
      const comp = item.getComponent("minecraft:item");
      if (!comp) continue;
      const lore = comp.getLore ? comp.getLore() : [];
      const name = comp.nameTag || "";
      if (lore.some(l => l.includes("Espinhos")) || name.includes("Espinhos")) return true;
    }
  } catch (_) {}
  return false;
}

function applyEffect(entity, type) {
  const now = system.currentTick;
  let cfg;
  if (type === "blood") cfg = { interval: 40, damage: 1, dur: 120, slow: true };
  else if (type === "corrode") cfg = { interval: 60, damage: 0.5, dur: 120 };
  else if (type === "corrode_weak") cfg = { interval: 80, damage: 0.25, dur: 160 };
  else if (type === "corrode_strong") cfg = { interval: 40, damage: 2, dur: 120 };
  else return;

  const ex = active.get(entity.id);
  if (ex) {
    ex.expire = now + cfg.dur;
    ex.nextDamage = Math.min(ex.nextDamage, now + cfg.interval);
    return;
  }
  active.set(entity.id, {
    type,
    expire: now + cfg.dur,
    nextDamage: now + cfg.interval,
    interval: cfg.interval,
    damage: cfg.damage
  });
  if (cfg.slow) {
    try { entity.addEffect("slowness", 120, { amplifier: 0, showParticles: false }); } catch (_) {}
  }
  log("Efeito " + type + " em " + entity.typeId);
}

function burstDeepWound(entity) {
  const hits = getFlag(entity, "bleed_hits", 0);
  if (hits >= 3) {
    try { entity.applyDamage(2); } catch (_) {}
    log("Ferida Profunda em " + entity.typeId);
  }
  setFlag(entity, "bleed_hits", 0);
}

world.afterEvents.entityHurt.subscribe((ev) => {
  const { hurtEntity, damageSource } = ev;
  if (!hurtEntity || !damageSource) return;
  const attacker = damageSource.damagingEntity;

  if (hurtEntity.typeId === "minecraft:player" && attacker && attacker.typeId !== "minecraft:player") {
    if (hasThorns(hurtEntity)) {
      const c = classify(attacker);
      if (c === "blood") applyEffect(attacker, "blood");
      else if (c === "corrode") applyEffect(attacker, "corrode");
      else if (c === "corrode_weak") applyEffect(attacker, "corrode_weak");
      else if (c === "corrode_strong") applyEffect(attacker, "corrode_strong");
    }
  }

  if (attacker && attacker.typeId === "minecraft:player") {
    const d = active.get(hurtEntity.id);
    if (d && d.type === "blood") {
      setFlag(hurtEntity, "bleed_hits", getFlag(hurtEntity, "bleed_hits", 0) + 1);
    }
  }
});

system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, data] of Array.from(active.entries())) {
    if (now >= data.expire) {
      const ent = world.getDimension("overworld").getEntity(id);
      if (ent && data.type === "blood") burstDeepWound(ent);
      active.delete(id);
      continue;
    }
    if (now >= data.nextDamage) {
      data.nextDamage = now + data.interval;
      const ent = world.getDimension("overworld").getEntity(id);
      if (!ent) { active.delete(id); continue; }
      try { ent.applyDamage(data.damage); } catch (_) {}
      try {
        if (data.type === "blood") world.getDimension("overworld").spawnParticle("minecraft:critical_hit_emitter", ent.location);
        else if (data.type === "corrode_weak") world.getDimension("overworld").spawnParticle("minecraft:sonic_explosion", ent.location);
        else world.getDimension("overworld").spawnParticle("minecraft:basic_smoke_particle", ent.location);
      } catch (_) {}
    }
  }
}, 20);

export function initEfeitos() {
  log("Efeitos iniciados");
                                           }
