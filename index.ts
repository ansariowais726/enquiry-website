import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  const body = await req.json().catch(() => null);
  if (!body) return reply({ error: "Bad request" }, 400);
  if (body.company) return reply({ ok: true }); // spam bot trap

  const clean = (v: unknown) => String(v ?? "").trim().slice(0, 500);
  const lead = {
    name: clean(body.name),
    phone: clean(body.phone),
    email: clean(body.email),
    service: clean(body.service),
    message: clean(body.message),
  };

  // Server par dobara check, kyunki browser ka check bypass ho sakta hai
  const valid =
    lead.name.length >= 2 &&
    /^[6-9]\d{9}$/.test(lead.phone) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) &&
    ["Website design", "Social media", "Online ads"].includes(lead.service) &&
    lead.message.length >= 5;
  if (!valid) return reply({ error: "Invalid details" }, 400);

  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!)["default"],
  );

  // Step 1: pehle save
  const { data, error } = await db.from("leads").insert(lead).select().single();
  if (error) {
    console.error(error.message);
    return reply({ error: "Could not save" }, 500);
  }

  // Step 2: phir WhatsApp
  const time = new Date(data.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const text = `New enquiry\nName: ${lead.name}\nPhone: ${lead.phone}\nEmail: ${lead.email}\nService: ${lead.service}\nMessage: ${lead.message}\nTime: ${time}`;
  const params = new URLSearchParams({
    phone: Deno.env.get("WHATSAPP_PHONE") ?? "",
    apikey: Deno.env.get("CALLMEBOT_APIKEY") ?? "",
    text,
  });

  try {
    const res = await fetch(`https://api.callmebot.com/whatsapp.php?${params}`);
    console.log("CallMeBot:", res.status, await res.text());
    if (res.ok) await db.from("leads").update({ whatsapp_sent: true }).eq("id", data.id);
  } catch {
    console.error("CallMeBot request failed");
  }

  return reply({ ok: true }); // lead save ho chuki hai
});
