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

/** Los errores de Supabase llegan en inglés: aquí se dicen como en la app, en el idioma de la página. */
const EN = document.documentElement.lang === "en";
const T = EN ? {
  credenciales: "That email or password isn't right.",
  sinConfirmar: "You haven't confirmed your email yet.",
  corta: "The password needs at least 6 characters.",
  igual: "The new password has to be different from the old one.",
  caducado: "The link has expired. Ask for a new one in the app.",
  muchos: "Too many tries. Wait a moment and try again.",
  red: "No connection. Check your network and try again.",
  otro: "Something went wrong. Try again in a while.",
} : {
  credenciales: "El correo o la contraseña no son correctos.",
  sinConfirmar: "Todavía no has confirmado tu correo.",
  corta: "La contraseña tiene que tener al menos 6 caracteres.",
  igual: "La contraseña nueva tiene que ser distinta de la anterior.",
  caducado: "El enlace ha caducado. Pide otro desde la app.",
  muchos: "Demasiados intentos. Espera un poco y vuelve a probar.",
  red: "Sin conexión. Comprueba la red y vuelve a probar.",
  otro: "Algo ha fallado. Vuelve a probar en un rato.",
};
export function textoDeError(error) {
  const m = String(error?.message || error || "").toLowerCase();
  if (m.includes("invalid login") || m.includes("invalid credentials")) return T.credenciales;
  if (m.includes("email not confirmed")) return T.sinConfirmar;
  if (m.includes("password should be") || m.includes("at least")) return T.corta;
  if (m.includes("same password") || m.includes("different from the old")) return T.igual;
  if (m.includes("expired") || m.includes("invalid") && m.includes("token")) return T.caducado;
  if (m.includes("rate limit") || m.includes("too many")) return T.muchos;
  if (m.includes("fetch") || m.includes("network")) return T.red;
  return T.otro;
}
