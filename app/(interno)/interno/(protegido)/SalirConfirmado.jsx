"use client";

import { useRef, useState } from "react";
import { Boton } from "@/app/components/ui/Boton";
import { useCaptura } from "./Captura";
import { borrarBorradorCotizador } from "./cotizador/borrador";
import { Confirmar } from "./diagnostico/Confirmar";
import { borrarLlamada } from "./diagnostico/llamada/useLlamada";

// "Salir" de la barra de /interno. Con datos capturados en el diagnóstico,
// antes pregunta (lote 20); sin datos, sale directo. `accion` es la server
// action salir(). Al salir de verdad, se borran las notas de la llamada que
// haya en la pestaña (lote 25).
export function SalirConfirmado({ accion, textosConfirmar }) {
  const { hayDatos, setHayDatos } = useCaptura();
  const [preguntando, setPreguntando] = useState(false);
  const formulario = useRef(null);
  const confirmado = useRef(false);

  return (
    <form
      ref={formulario}
      action={accion}
      onSubmit={(evento) => {
        if (hayDatos && !confirmado.current) {
          evento.preventDefault();
          setPreguntando(true);
          return;
        }
        borrarLlamada();
        borrarBorradorCotizador();
      }}
    >
      <Boton variante="secundario" type="submit" compacto>
        Salir
      </Boton>
      <Confirmar
        abierto={preguntando}
        textos={textosConfirmar}
        onCancelar={() => setPreguntando(false)}
        onConfirmar={() => {
          confirmado.current = true;
          setPreguntando(false);
          setHayDatos(false);
          formulario.current?.requestSubmit();
        }}
      />
    </form>
  );
}
