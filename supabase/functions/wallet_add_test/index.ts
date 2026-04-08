import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

type AddCoinsRequest = {
  amount: number;
  ref_id: string;
  reason: string;
  game_id?: string | null;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceKey) {
      return new Response(
        JSON.stringify({
          error: "Missing env",
          details:
            "Require SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabaseAuth = createClient(supabaseUrl, anonKey, {
      global: {
        headers: { Authorization: authHeader },
      },
      auth: {
        persistSession: false,
      },
    });

    const {
      data: { user },
      error: userErr,
    } = await supabaseAuth.auth.getUser();

    if (userErr || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized", details: userErr?.message }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const body = (await req.json()) as AddCoinsRequest;
    const amount = Number(body.amount);
    const ref_id = String(body.ref_id ?? "");
    const reason = String(body.reason ?? "");
    const game_id = body.game_id ?? null;

    if (!Number.isFinite(amount) || amount <= 0) {
      return new Response(JSON.stringify({ error: "Invalid amount" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!ref_id || !reason) {
      return new Response(JSON.stringify({ error: "Missing ref_id or reason" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    });

    const { error: ledgerInsertErr } = await supabaseAdmin
      .from("wallet_ledger")
      .insert({
        user_id: user.id,
        delta: amount,
        type: reason.includes("test") ? "test" : "topup",
        reason,
        ref_id,
        game_id,
      });

    if (ledgerInsertErr) {
      const { data: w } = await supabaseAdmin
        .from("wallets")
        .select("balance")
        .eq("user_id", user.id)
        .maybeSingle();

      return new Response(
        JSON.stringify({
          success: true,
          duplicated: true,
          new_balance: w?.balance ?? 0,
          ref_id,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: wallet, error: walletErr } = await supabaseAdmin
      .from("wallets")
      .select("balance")
      .eq("user_id", user.id)
      .maybeSingle();

    if (walletErr) throw walletErr;

    const current = wallet?.balance ?? 0;
    const next = current + amount;

    if (!wallet) {
      const { error: insErr } = await supabaseAdmin
        .from("wallets")
        .insert({ user_id: user.id, balance: next });
      if (insErr) throw insErr;
    } else {
      const { error: updErr } = await supabaseAdmin
        .from("wallets")
        .update({ balance: next, updated_at: new Date().toISOString() })
        .eq("user_id", user.id);
      if (updErr) throw updErr;
    }

    return new Response(
      JSON.stringify({
        success: true,
        new_balance: next,
        amount_added: amount,
        ref_id,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in wallet_add_test:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
