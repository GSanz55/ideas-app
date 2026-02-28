import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import express from "npm:express@4.18.2";

const app = express();
app.use(express.json());

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

app.use((req, res, next) => {
  res.set(corsHeaders);
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_ANON_KEY") ?? ""
);

app.get("/ideas-api/ideas", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("ideas")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/ideas-api/ideas", async (req, res) => {
  try {
    const { titulo, descripcion, estado = "pendiente" } = req.body;

    if (!titulo) {
      return res.status(400).json({ success: false, error: "titulo is required" });
    }

    const { data, error } = await supabase
      .from("ideas")
      .insert([{ titulo, descripcion: descripcion || "", estado }])
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/ideas-api/ideas/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, estado } = req.body;

    const updates: Record<string, string> = { updated_at: new Date().toISOString() };
    if (titulo !== undefined) updates.titulo = titulo;
    if (descripcion !== undefined) updates.descripcion = descripcion;
    if (estado !== undefined) updates.estado = estado;

    const { data, error } = await supabase
      .from("ideas")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete("/ideas-api/ideas/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("ideas")
      .delete()
      .eq("id", id);

    if (error) throw error;

    res.json({ success: true, message: "Idea deleted" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});

app.listen(8000);
