"use client";

import { useEffect } from "react";
import { borrarBorradorCotizador } from "../(protegido)/cotizador/borrador";

export function LimpiarBorrador() {
  useEffect(borrarBorradorCotizador, []);
  return null;
}
