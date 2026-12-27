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
    return user.id ? String(user.id) : null;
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

async function handleApi(request, env) {
  if (request.method !== "POST") return response({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);

  let body;
  try { body = await request.json(); }
  catch { return response({ ok: false, error: "BAD_JSON" }, 400); }

  const userId = await verifyInitData(body.initData, env.BOT_TOKEN);
  if (!userId) return response({ ok: false, error: "AUTH_FAILED" }, 401);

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
