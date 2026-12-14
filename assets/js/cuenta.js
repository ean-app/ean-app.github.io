// Ean, lo común de las páginas de cuenta (borrar la cuenta, nueva contraseña).
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, detectSessionInUrl: true, flowType: "implicit" },
});

/** Enseña un aviso (ok o error) en el elemento dado. */
export function avisar(el, tipo, texto) {
  el.className = "aviso " + (tipo === "ok" ? "aviso-ok" : "aviso-error");
  el.textContent = texto;
  el.hidden = false;
}

/** Los errores de Supabase llegan en inglés: aquí se dicen como en la app. */
export function textoDeError(error) {
  const m = String(error?.message || error || "").toLowerCase();
  if (m.includes("invalid login") || m.includes("invalid credentials")) return "El correo o la contraseña no son correctos.";
  if (m.includes("email not confirmed")) return "Todavía no has confirmado tu correo.";
  if (m.includes("password should be") || m.includes("at least")) return "La contraseña tiene que tener al menos 6 caracteres.";
  if (m.includes("same password") || m.includes("different from the old")) return "La contraseña nueva tiene que ser distinta de la anterior.";
  if (m.includes("expired") || m.includes("invalid") && m.includes("token")) return "El enlace ha caducado. Pide otro desde la app.";
  if (m.includes("rate limit") || m.includes("too many")) return "Demasiados intentos. Espera un poco y vuelve a probar.";
  if (m.includes("fetch") || m.includes("network")) return "Sin conexión. Comprueba la red y vuelve a probar.";
  return "Algo ha fallado. Vuelve a probar en un rato.";
}
