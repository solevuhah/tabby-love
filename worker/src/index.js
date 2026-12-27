const corsHeaders = {
  "Access-Control-Allow-Origin": "https://solevuhah.github.io",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

function response(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}

async function hmac(keyBytes, message) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}

function hex(bytes) {
  return [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function verifyInitData(initData, botToken) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  const authDate = Number(params.get("auth_date") || 0);
  const now = Math.floor(Date.now() / 1000);
  if (!receivedHash || !authDate || now - authDate > 86400 || authDate > now + 60) return null;

  params.delete("hash");
  const checkString = [...params.entries()]
    .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");

  const secret = await hmac(new TextEncoder().encode("WebAppData"), botToken);
  const calculated = hex(await hmac(secret, checkString));
  if (calculated !== receivedHash.toLowerCase()) return null;

  try {
    const user = JSON.parse(params.get("user") || "{}");
    return user.id ? { id: String(user.id), firstName: String(user.first_name || ''), username: String(user.username || '') } : null;
  } catch {
    return null;
  }
}

async function sendTelegramMessage(env, chatId, text, keyboard) {
  const payload = { chat_id: chatId, text };
  if (keyboard) payload.reply_markup = keyboard;
  const result = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await result.json();
  if (!data.ok) throw new Error(data.description || "Telegram sendMessage failed");
  return data;
}

async function handleWebhook(request, env) {
  if (env.WEBHOOK_SECRET) {
    const supplied = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (supplied !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
  }

  const update = await request.json();
  if (update.update_id == null) return new Response("ok");

  const inserted = await env.DB.prepare(
    "INSERT OR IGNORE INTO telegram_updates (update_id, created_at) VALUES (?, ?)"
  ).bind(update.update_id, Date.now()).run();

  if (!inserted.meta.changes) return new Response("ok");

  const message = update.message;
  const match = message?.text?.trim().match(/^\/start(?:@\w+)?(?:\s|$)/i);
  if (match) {
    const keyboard = {
      inline_keyboard: [[{
        text: "🐾 Открыть Tabby Love",
        web_app: { url: (env.GAME_URL || "https://solevuhah.github.io/tabby-love/") + "?v=cloud-save-queue-v3-20261227" }
      }]]
    };

    try {
      await sendTelegramMessage(
        env,
        message.chat.id,
        "Привет! 🐱\nТвой котик уже ждёт тебя. Заходи поиграть!",
        keyboard
      );
    } catch (error) {
      // Разрешаем Telegram повторить update, если отправка не удалась.
      await env.DB.prepare("DELETE FROM telegram_updates WHERE update_id = ?").bind(update.update_id).run();
      throw error;
    }
  }

  return new Response("ok");
}


let coopSchemaPromise = null;

async function ensureCoopTables(env) {
  if (!coopSchemaPromise) {
    coopSchemaPromise = (async () => {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS coop_sessions (id TEXT PRIMARY KEY, member_a_id TEXT NOT NULL, member_b_id TEXT NOT NULL, save_json TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, tick_owner_id TEXT, tick_lease_until INTEGER NOT NULL DEFAULT 0)").run();
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS coop_members (telegram_id TEXT PRIMARY KEY, session_id TEXT NOT NULL, role TEXT NOT NULL, display_name TEXT NOT NULL, last_seen INTEGER NOT NULL)").run();
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS coop_invites (token TEXT PRIMARY KEY, inviter_id TEXT NOT NULL, inviter_name TEXT NOT NULL, save_json TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, used_at INTEGER, accepted_by TEXT)").run();
      await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_coop_members_session ON coop_members(session_id)").run();
      await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_coop_invites_inviter ON coop_invites(inviter_id, expires_at)").run();
    })().catch(error => { coopSchemaPromise = null; throw error; });
  }
  return coopSchemaPromise;
}

function randomToken(bytes = 18) {
  const data = new Uint8Array(bytes);
  crypto.getRandomValues(data);
  return [...data].map(value => value.toString(16).padStart(2, "0")).join("");
}

function safeDisplayName(value) {
  const cleaned = Array.from(String(value || "Игрок"))
    .filter(char => char.charCodeAt(0) >= 32 && char.charCodeAt(0) !== 127 && char !== "<" && char !== ">")
    .join("");
  return cleaned.trim().slice(0, 32) || "Игрок";
}

function validCoopSave(value) {
  return value && typeof value === "object" &&
    Number.isFinite(Number(value.level)) && Number(value.level) >= 1 &&
    Number.isFinite(Number(value.coins)) && Number(value.coins) >= 0;
}


function coopLevelNeed(level) {
  return Math.floor(120 * Math.pow(1.38, Math.max(0, level - 1)));
}

function coopTotalXp(save) {
  const level = Math.max(1, Math.min(500, Math.floor(Number(save?.level) || 1)));
  let total = Math.max(0, Math.min(1e15, Number(save?.xp) || 0));
  for (let currentLevel = 1; currentLevel < level; currentLevel++) {
    total = Math.min(1e15, total + coopLevelNeed(currentLevel));
  }
  return total;
}

function applyCoopTotalXp(save, total) {
  let remaining = Math.max(0, Math.min(1e15, Number(total) || 0));
  let level = 1;
  while (level < 500) {
    const required = coopLevelNeed(level);
    if (!Number.isFinite(required) || remaining < required) break;
    remaining -= required;
    level++;
  }
  save.level = level;
  save.xp = remaining;
}

function mergeCoopSaves(current, base, incoming) {
  const merged = JSON.parse(JSON.stringify(current || {}));
  const before = base && typeof base === "object" ? base : {};
  const next = incoming && typeof incoming === "object" ? incoming : {};

  const currentRebirths = Math.max(0, Number(merged.rebirths) || 0);
  const baseRebirths = Math.max(0, Number(before.rebirths) || 0);
  const incomingRebirths = Math.max(0, Number(next.rebirths) || 0);
  const staleGeneration = currentRebirths > baseRebirths && incomingRebirths <= currentRebirths;

  // A client still working from the pre-rebirth snapshot must not undo the reset
  // or add old-generation coins/XP back into the new run.
  if (staleGeneration) return merged;

  const rebirthAdvanced = incomingRebirths > currentRebirths;
  const addNumber = (key, minimum = 0) => {
    const delta = Number(next[key] || 0) - Number(before[key] || 0);
    if (delta) merged[key] = Math.max(minimum, Number(merged[key] || 0) + delta);
  };

  if (rebirthAdvanced) {
    // Apply a rebirth exactly once. Unlike ordinary progress, level, XP and coins
    // intentionally move backwards when the shared pet is reborn.
    merged.rebirths = incomingRebirths;
    merged.level = Math.max(1, Math.floor(Number(next.level) || 1));
    merged.xp = Math.max(0, Number(next.xp) || 0);
    merged.coins = Math.max(0, Number(next.coins) || 0);
    ["hunger", "happy", "energy", "clean"].forEach(key => {
      if (next[key] !== undefined) merged[key] = Math.max(0, Math.min(100, Number(next[key]) || 0));
    });
    ["totalEarned", "totalClicks", "visits", "incomeLevel", "clickLevel"].forEach(key => addNumber(key));
  } else {
    ["coins", "totalEarned", "totalClicks", "visits", "incomeLevel", "clickLevel"].forEach(key => addNumber(key));
    const xpDelta = coopTotalXp(next) - coopTotalXp(before);
    if (xpDelta) applyCoopTotalXp(merged, coopTotalXp(merged) + xpDelta);

    ["hunger", "happy", "energy", "clean"].forEach(key => {
      const delta = Number(next[key] ?? before[key] ?? 0) - Number(before[key] || 0);
      if (delta) merged[key] = Math.max(0, Math.min(100, Number(merged[key] || 0) + delta));
    });
    merged.rebirths = Math.max(currentRebirths, incomingRebirths);
  }

  merged.bedTier = Math.max(Number(merged.bedTier || 0), Number(next.bedTier || 0));

  const mergeNumericMap = key => {
    const currentMap = merged[key] && typeof merged[key] === "object" ? merged[key] : {};
    const beforeMap = before[key] && typeof before[key] === "object" ? before[key] : {};
    const nextMap = next[key] && typeof next[key] === "object" ? next[key] : {};
    const result = { ...currentMap };
    const keys = new Set([...Object.keys(beforeMap), ...Object.keys(nextMap)]);
    keys.forEach(item => {
      const delta = Number(nextMap[item] || 0) - Number(beforeMap[item] || 0);
      if (delta) result[item] = Math.max(0, Number(currentMap[item] || 0) + delta);
    });
    merged[key] = result;
  };
  mergeNumericMap("itemLevels");

  ["owned", "decorOwned", "inventory"].forEach(key => {
    if (!Array.isArray(next[key])) return;
    const existing = Array.isArray(merged[key]) ? merged[key] : [];
    const combined = new Map();
    [...existing, ...next[key]].forEach(item => combined.set(JSON.stringify(item), item));
    merged[key] = [...combined.values()];
  });

  ["name", "catGender", "catSkin", "careDay", "careDone", "petScale"].forEach(key => {
    if (next[key] !== undefined && JSON.stringify(next[key]) !== JSON.stringify(before[key])) merged[key] = next[key];
  });
  ["decorEquipped", "decorLayout"].forEach(key => {
    const currentMap = merged[key] && typeof merged[key] === "object" ? merged[key] : {};
    const beforeMap = before[key] && typeof before[key] === "object" ? before[key] : {};
    const nextMap = next[key] && typeof next[key] === "object" ? next[key] : {};
    const result = { ...currentMap };
    new Set([...Object.keys(beforeMap), ...Object.keys(nextMap)]).forEach(item => {
      if (JSON.stringify(nextMap[item]) !== JSON.stringify(beforeMap[item])) {
        if (nextMap[item] === undefined) delete result[item];
        else result[item] = nextMap[item];
      }
    });
    merged[key] = result;
  });
  ["last", "needsAt"].forEach(key => {
    if (next[key] !== undefined) merged[key] = Math.max(Number(merged[key] || 0), Number(next[key] || 0));
  });
  return merged;
}
async function getCoopSession(env, userId, now, touch = true) {
  const member = await env.DB.prepare(
    "SELECT session_id, role FROM coop_members WHERE telegram_id = ?"
  ).bind(userId).first();
  if (!member) return null;

  if (touch) await env.DB.prepare(
    "UPDATE coop_members SET last_seen = ? WHERE telegram_id = ?"
  ).bind(now, userId).run();

  let session = await env.DB.prepare(
    "SELECT id, member_a_id, member_b_id, save_json, created_at, updated_at, tick_owner_id, tick_lease_until FROM coop_sessions WHERE id = ?"
  ).bind(member.session_id).first();
  if (!session) {
    await env.DB.prepare("DELETE FROM coop_members WHERE telegram_id = ?").bind(userId).run();
    return null;
  }

  // Only one open client advances passive income and needs. A short renewable
  // lease automatically moves to the other partner if the current leader closes.
  if (Number(session.tick_lease_until || 0) <= now || session.tick_owner_id === userId) {
    await env.DB.prepare(
      "UPDATE coop_sessions SET tick_owner_id = ?, tick_lease_until = ? WHERE id = ? AND (tick_lease_until <= ? OR tick_owner_id = ?)"
    ).bind(userId, now + 7000, session.id, now, userId).run();
    session = await env.DB.prepare(
      "SELECT id, member_a_id, member_b_id, save_json, created_at, updated_at, tick_owner_id, tick_lease_until FROM coop_sessions WHERE id = ?"
    ).bind(member.session_id).first();
  }

  const partnerId = session.member_a_id === userId ? session.member_b_id : session.member_a_id;
  const partner = await env.DB.prepare(
    "SELECT display_name FROM coop_members WHERE telegram_id = ? AND session_id = ?"
  ).bind(partnerId, session.id).first();

  let saved = null;
  try { saved = JSON.parse(session.save_json); } catch {}
  return {
    sessionId: session.id,
    partnerName: partner?.display_name || "Игрок",
    save: saved,
    startedAt: Number(session.created_at || now),
    updatedAt: Number(session.updated_at || now),
    isTickOwner: session.tick_owner_id === userId
  };
}

async function handleApi(request, env) {
  if (request.method !== "POST") return response({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);

  let body;
  try { body = await request.json(); }
  catch { return response({ ok: false, error: "BAD_JSON" }, 400); }

  const user = await verifyInitData(body.initData, env.BOT_TOKEN);
  const userId = user?.id;
  if (!userId) return response({ ok: false, error: "AUTH_FAILED" }, 401);
  const displayName = safeDisplayName(user.firstName || user.username || body.displayName || "Игрок");
  await ensureCoopTables(env);

  if (body.action === "load") {
    const row = await env.DB.prepare("SELECT save_json, updated_at FROM players WHERE telegram_id = ?").bind(userId).first();
    const meta = await env.DB.prepare("SELECT value FROM settings WHERE key = 'GLOBAL_RESET_AT'").first();
    const resetAt = Number(meta?.value || 0);
    let saved = null;
    if (row?.save_json) {
      try {
        const candidate = JSON.parse(row.save_json);
        // A save is visible only when it belongs to the current reset generation.
        if (Number(candidate?.globalResetAt || 0) === resetAt &&
            Number(row.updated_at || 0) >= resetAt) saved = candidate;
      } catch {}
    }
    return response({ ok: true, save: saved, resetAt });
  }

  if (body.action === "save") {
    const gameSave = body.data;
    if (!gameSave || typeof gameSave !== "object" ||
        !Number.isFinite(Number(gameSave.level)) || Number(gameSave.level) < 1 ||
        !Number.isFinite(Number(gameSave.coins)) || Number(gameSave.coins) < 0) {
      return response({ ok: false, error: "INVALID_SAVE" }, 400);
    }

    const resetMeta = await env.DB.prepare("SELECT value FROM settings WHERE key = 'GLOBAL_RESET_AT'").first();
    const resetAt = Number(resetMeta?.value || 0);
    // Require the client to acknowledge the current reset generation.
    // Older clients cannot revive stale local saves by merely refreshing their timestamp.
    if (resetAt > 0 && Number(gameSave.globalResetAt || 0) !== resetAt) {
      return response({ ok: false, error: "GLOBAL_RESET_REQUIRED" }, 409);
    }
    if (Number(gameSave.last || 0) <= resetAt) {
      return response({ ok: false, error: "GLOBAL_RESET_REQUIRED" }, 409);
    }
    // The reset generation check above is authoritative. Replace any stale row
    // rather than rejecting it, otherwise the client can get stuck resetting on every reload.

    const encoded = JSON.stringify(gameSave);
    if (encoded.length > 8000) return response({ ok: false, error: "SAVE_TOO_LARGE" }, 413);

    await env.DB.prepare(
      "INSERT INTO players (telegram_id, save_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(telegram_id) DO UPDATE SET save_json = excluded.save_json, updated_at = excluded.updated_at"
    ).bind(userId, encoded, Date.now()).run();

    return response({ ok: true });
  }


  if (body.action === "coop_status") {
    const current = await getCoopSession(env, userId, Date.now());
    return response({ ok: true, session: current });
  }

  if (body.action === "coop_create_invite") {
    const current = await getCoopSession(env, userId, Date.now(), false);
    if (current) return response({ ok: false, error: "ALREADY_IN_COOP" }, 409);
    const gameSave = body.data;
    if (!validCoopSave(gameSave)) return response({ ok: false, error: "INVALID_SAVE" }, 400);
    const encoded = JSON.stringify(gameSave);
    if (encoded.length > 8000) return response({ ok: false, error: "SAVE_TOO_LARGE" }, 413);
    const token = randomToken(18);
    const now = Date.now();
    // Replace older unaccepted invitations so the "send again" action never
    // leaves a stale or expired token as the only usable link.
    await env.DB.batch([
      env.DB.prepare("DELETE FROM coop_invites WHERE inviter_id = ? AND used_at IS NULL").bind(userId),
      env.DB.prepare(
        "INSERT INTO coop_invites (token, inviter_id, inviter_name, save_json, created_at, expires_at, used_at, accepted_by) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)"
      ).bind(token, userId, displayName, encoded, now, now + 86400000)
    ]);
    return response({ ok: true, token, expiresAt: now + 86400000 });
  }

  if (body.action === "coop_preview_invite") {
    const token = String(body.token || "");
    if (!/^[a-f0-9]{36}$/.test(token)) return response({ ok: false, error: "INVITE_INVALID" }, 400);
    const invite = await env.DB.prepare(
      "SELECT inviter_id, inviter_name, expires_at, used_at FROM coop_invites WHERE token = ?"
    ).bind(token).first();
    if (!invite || Number(invite.expires_at) <= Date.now() || invite.used_at) {
      return response({ ok: false, error: "INVITE_EXPIRED" }, 410);
    }
    if (invite.inviter_id === userId) return response({ ok: false, error: "INVITE_SELF" }, 400);
    const inviterMember = await env.DB.prepare(
      "SELECT telegram_id FROM coop_members WHERE telegram_id = ?"
    ).bind(invite.inviter_id).first();
    const inviteeMember = await env.DB.prepare(
      "SELECT telegram_id FROM coop_members WHERE telegram_id = ?"
    ).bind(userId).first();
    if (inviterMember || inviteeMember) return response({ ok: false, error: "PLAYER_ALREADY_IN_COOP" }, 409);
    return response({ ok: true, inviterName: invite.inviter_name });
  }

  if (body.action === "coop_accept_invite") {
    const token = String(body.token || "");
    if (!/^[a-f0-9]{36}$/.test(token)) return response({ ok: false, error: "INVITE_INVALID" }, 400);
    const now = Date.now();
    const invite = await env.DB.prepare(
      "SELECT inviter_id, inviter_name, save_json, expires_at, used_at FROM coop_invites WHERE token = ?"
    ).bind(token).first();
    if (!invite || Number(invite.expires_at) <= now || invite.used_at) {
      return response({ ok: false, error: "INVITE_EXPIRED" }, 410);
    }
    if (invite.inviter_id === userId) return response({ ok: false, error: "INVITE_SELF" }, 400);
    const inviterMember = await env.DB.prepare("SELECT telegram_id FROM coop_members WHERE telegram_id = ?").bind(invite.inviter_id).first();
    const inviteeMember = await env.DB.prepare("SELECT telegram_id FROM coop_members WHERE telegram_id = ?").bind(userId).first();
    if (inviterMember || inviteeMember) return response({ ok: false, error: "PLAYER_ALREADY_IN_COOP" }, 409);
    const claimed = await env.DB.prepare(
      "UPDATE coop_invites SET used_at = ?, accepted_by = ? WHERE token = ? AND used_at IS NULL AND expires_at > ?"
    ).bind(now, userId, token, now).run();
    if (!claimed.meta.changes) return response({ ok: false, error: "INVITE_EXPIRED" }, 410);

    const sessionId = randomToken(16);
    const encodedSeed = invite.save_json;
    try {
      await env.DB.batch([
        env.DB.prepare(
          "INSERT INTO coop_sessions (id, member_a_id, member_b_id, save_json, created_at, updated_at, tick_owner_id, tick_lease_until) VALUES (?, ?, ?, ?, ?, ?, ?, 0)"
        ).bind(sessionId, invite.inviter_id, userId, encodedSeed, now, now, invite.inviter_id),
        env.DB.prepare(
          "INSERT INTO coop_members (telegram_id, session_id, role, display_name, last_seen) VALUES (?, ?, 'owner', ?, ?)"
        ).bind(invite.inviter_id, sessionId, invite.inviter_name, now),
        env.DB.prepare(
          "INSERT INTO coop_members (telegram_id, session_id, role, display_name, last_seen) VALUES (?, ?, 'partner', ?, ?)"
        ).bind(userId, sessionId, displayName, now)
      ]);
    } catch (error) {
      await env.DB.prepare(
        "UPDATE coop_invites SET used_at = NULL, accepted_by = NULL WHERE token = ? AND accepted_by = ?"
      ).bind(token, userId).run();
      return response({ ok: false, error: "PLAYER_ALREADY_IN_COOP" }, 409);
    }
    const current = await getCoopSession(env, userId, now);
    return response({ ok: true, session: current });
  }

  if (body.action === "coop_save") {
    const sessionId = String(body.sessionId || "");
    const membership = await env.DB.prepare(
      "SELECT session_id FROM coop_members WHERE telegram_id = ?"
    ).bind(userId).first();
    if (!membership || membership.session_id !== sessionId) {
      return response({ ok: false, error: "COOP_SESSION_ENDED" }, 410);
    }
    const gameSave = body.data;
    if (!validCoopSave(gameSave)) return response({ ok: false, error: "INVALID_SAVE" }, 400);
    // Use optimistic concurrency so two nearly simultaneous saves cannot
    // overwrite one another after reading the same previous session snapshot.
    for (let attempt = 0; attempt < 6; attempt++) {
      const row = await env.DB.prepare(
        "SELECT save_json, updated_at FROM coop_sessions WHERE id = ?"
      ).bind(sessionId).first();
      if (!row) return response({ ok: false, error: "COOP_SESSION_ENDED" }, 410);

      let currentSave = {};
      try { currentSave = JSON.parse(row.save_json); } catch {}
      const mergedSave = mergeCoopSaves(currentSave, body.baseData, gameSave);
      if (!validCoopSave(mergedSave)) return response({ ok: false, error: "INVALID_SAVE" }, 400);
      const encoded = JSON.stringify(mergedSave);
      if (encoded.length > 8000) return response({ ok: false, error: "SAVE_TOO_LARGE" }, 413);

      const updatedAt = Math.max(Date.now(), Number(row.updated_at || 0) + 1);
      const written = await env.DB.prepare(
        "UPDATE coop_sessions SET save_json = ?, updated_at = ? WHERE id = ? AND updated_at = ?"
      ).bind(encoded, updatedAt, sessionId, Number(row.updated_at || 0)).run();

      if (written.meta.changes) {
        return response({ ok: true, updatedAt, save: mergedSave });
      }
    }
    return response({ ok: false, error: "COOP_SAVE_CONFLICT" }, 409);
  }

  if (body.action === "coop_leave") {
    const membership = await env.DB.prepare(
      "SELECT session_id FROM coop_members WHERE telegram_id = ?"
    ).bind(userId).first();
    if (!membership) return response({ ok: true, left: false });
    const members = await env.DB.prepare(
      "SELECT telegram_id FROM coop_members WHERE session_id = ?"
    ).bind(membership.session_id).all();
    const ids = (members.results || []).map(row => row.telegram_id);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM coop_invites WHERE inviter_id IN (SELECT telegram_id FROM coop_members WHERE session_id = ?)").bind(membership.session_id),
      env.DB.prepare("DELETE FROM coop_members WHERE session_id = ?").bind(membership.session_id),
      env.DB.prepare("DELETE FROM coop_sessions WHERE id = ?").bind(membership.session_id)
    ]);
    return response({ ok: true, left: true });
  }

  return response({ ok: false, error: "UNKNOWN_ACTION" }, 400);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if (url.pathname === "/telegram-webhook" && request.method === "POST") {
      try { return await handleWebhook(request, env); }
      catch (error) {
        console.error("Webhook error:", error);
        return new Response("webhook error", { status: 500 });
      }
    }
    if (url.pathname === "/api") {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
      return handleApi(request, env);
    }
    if (url.pathname === "/health") return response({ ok: true, service: "Tabby Love Cloudflare Worker" });
    return response({ ok: false, error: "NOT_FOUND" }, 404);
  }
};
