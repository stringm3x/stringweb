"use client";

import { useEffect, useState } from "react";
import { borrarBorradorCotizador } from "./borrador";

const INTERVALO_SESION_MS = 60_000;

export function useSesionCotizador(huella) {
  const [autorizado, setAutorizado] = useState(true);

  useEffect(() => {
    const control = new AbortController();
    let verificando = false;

    async function revisar() {
      if (verificando) return;
      verificando = true;
      try {
        const respuesta = await fetch("/interno/cotizador/sesion", {
          cache: "no-store",
          redirect: "manual",
          signal: control.signal,
        });
        const denegada = respuesta.type === "opaqueredirect" ||
          [401, 403, 404].includes(respuesta.status);
        const distinta = respuesta.ok && (await respuesta.json()).huella !== huella;
        if (!control.signal.aborted && (denegada || distinta)) {
          borrarBorradorCotizador();
          setAutorizado(false);
          window.location.replace("/interno/entrar");
        }
      } catch {
        // Un corte de red no equivale a una sesión revocada. Se vuelve a comprobar.
      } finally {
        verificando = false;
      }
    }

    function alVolver() {
      if (document.visibilityState === "visible") void revisar();
    }

    function alMostrar(evento) {
      if (evento.persisted) void revisar();
    }

    const intervalo = window.setInterval(revisar, INTERVALO_SESION_MS);
    window.addEventListener("focus", alVolver);
    window.addEventListener("pageshow", alMostrar);
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      control.abort();
      window.clearInterval(intervalo);
      window.removeEventListener("focus", alVolver);
      window.removeEventListener("pageshow", alMostrar);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [huella]);

  return autorizado;
}
