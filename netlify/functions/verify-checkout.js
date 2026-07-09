const STRIPE_SESSION_URL = "https://api.stripe.com/v1/checkout/sessions/";

exports.handler = async (event) => {
  const sessionId = event.queryStringParameters?.session_id || "";
  if (!/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
    return json(400, { ok: false, error: "Missing or invalid session_id." });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return json(500, { ok: false, error: "Server is missing STRIPE_SECRET_KEY. Add it in Netlify site settings and redeploy." });
  }

  let session;
  try {
    const response = await fetch(
      `${STRIPE_SESSION_URL}${encodeURIComponent(sessionId)}?expand[]=line_items&expand[]=line_items.data.price`,
      { headers: { Authorization: `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}` } }
    );
    if (!response.ok) {
      return json(response.status === 404 ? 404 : 502, { ok: false, error: "Stripe could not find that checkout session." });
    }
    session = await response.json();
  } catch (err) {
    return json(502, { ok: false, error: "Could not reach Stripe right now. Try again in a moment." });
  }

  if (session.payment_status !== "paid") {
    return json(402, { ok: false, error: "This checkout has not completed payment yet." });
  }

  const plan = resolvePlan(session);
  if (!plan) {
    return json(422, {
      ok: false,
      error: `Payment succeeded but the amount/price did not match a known plan. Session ${sessionId} - contact support for manual unlock.`
    });
  }

  // Optional: if the browser sent a Supabase access token and this deployment
  // has Supabase configured, attribute the unlock to that account server-side.
  // The token is verified against Supabase Auth first - we never trust a
  // client-supplied user id, since that would let anyone unlock anyone's account.
  const accountResult = await tryUnlockAccount(event, plan);

  return json(200, { ok: true, plan, sessionId, account: accountResult });
};

async function tryUnlockAccount(event, planOverride) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const authHeader = event.headers?.authorization || event.headers?.Authorization || "";
  const accessToken = authHeader.replace(/^Bearer\s+/i, "");
  if (!supabaseUrl || !serviceRoleKey || !accessToken) return "skipped";

  try {
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${accessToken}`, apikey: serviceRoleKey }
    });
    if (!userResponse.ok) return "invalid-session";
    const user = await userResponse.json();
    if (!user?.id) return "invalid-session";

    const upsertResponse = await fetch(`${supabaseUrl}/rest/v1/entitlements`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Prefer: "resolution=merge-duplicates"
      },
      body: JSON.stringify({
        user_id: user.id,
        plan: planOverride,
        source: "stripe-checkout",
        code: event.queryStringParameters?.session_id || "",
        updated_at: new Date().toISOString()
      })
    });
    return upsertResponse.ok ? "unlocked" : "upsert-failed";
  } catch (err) {
    return "error";
  }
}

function resolvePlan(session) {
  const priceId = session.line_items?.data?.[0]?.price?.id || "";
  const priceEnvMap = {
    [process.env.STRIPE_PRICE_PRO]: "pro",
    [process.env.STRIPE_PRICE_CREATOR]: "creator",
    [process.env.STRIPE_PRICE_LIFETIME]: "lifetime"
  };
  if (priceId && priceEnvMap[priceId]) return priceEnvMap[priceId];

  // Fallback: match by amount + currency + mode so this keeps working even
  // before STRIPE_PRICE_* env vars are configured. Update these if pricing changes.
  const amount = session.amount_total;
  const currency = (session.currency || "").toLowerCase();
  const mode = session.mode;
  if (currency !== "gbp") return null;
  if (mode === "subscription") {
    if (amount === 499) return "pro";
    if (amount === 999) return "creator";
  } else if (mode === "payment") {
    if (amount === 3900) return "lifetime";
  }
  return null;
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(body)
  };
}
