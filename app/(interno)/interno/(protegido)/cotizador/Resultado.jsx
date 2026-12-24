function Fila({ nombre, valor }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-space-3 border-b border-borde py-space-2 last:border-b-0">
      <dt className="text-pequeno text-texto-suave">{nombre}</dt>
      <dd className="break-words text-right font-mono text-cifra text-texto">{valor}</dd>
    </div>
  );
}

export function Resultado({ resultado, pendiente, editado, resultadoRef }) {
  return (
    <section
      aria-labelledby="resultado-titulo"
      ref={resultadoRef}
      tabIndex={-1}
      className="min-w-0 rounded-md border border-borde p-space-4"
    >
      <h2 id="resultado-titulo" className="text-[20px] font-semibold tracking-tight">Resultado</h2>
      {resultado ? (
        <>
          <div className="my-space-4 border-y border-acento py-space-3">
            <p className="text-pequeno text-texto-suave">Inversión del proyecto · IVA incluido</p>
            <p className="break-words font-mono text-[32px] font-semibold leading-tight text-acento">{resultado.total}</p>
          </div>
          <dl aria-label="Desglose interno del proyecto">
            <Fila nombre="Mano de obra" valor={resultado.manoDeObra} />
            <Fila nombre="Gastos directos" valor={resultado.gastosDirectos} />
            <Fila nombre="Costo base interno" valor={resultado.costoBase} />
            <Fila nombre="Reserva sobre costo" valor={resultado.reserva} />
            <Fila nombre="Precio de venta sin IVA, previo al redondeo" valor={resultado.ventaObjetivo} />
            <Fila nombre="Subtotal de la inversión sin IVA" valor={resultado.subtotal} />
            <Fila nombre="IVA de la inversión" valor={resultado.iva} />
          </dl>

          <h3 className="mt-space-4 font-semibold">Calendario de pagos</h3>
          <dl>
            {resultado.pagos.map(({ porcentaje, monto }, i) => {
              const ultimo = i === resultado.pagos.length - 1;
              const momento = i === 0 ? "Al inicio" : ultimo ? "A la entrega" : `Pago ${i + 1}`;
              return <Fila key={i} nombre={`${momento} · ${porcentaje}%`} valor={monto} />;
            })}
          </dl>

          <h3 className="mt-space-4 font-semibold">Gastos mensuales del cliente</h3>
          <dl>
            <Fila nombre="Gastos recurrentes del cliente" valor={resultado.recurrentes} />
            <Fila nombre="Mantenimiento opcional" valor={resultado.mantenimiento} />
          </dl>
        </>
      ) : (
        <p role="status" className="mt-space-2 text-pequeno text-texto-suave">
          {pendiente ? "Calculando la cotización." : editado ? "Vuelve a calcular con los datos actualizados." : "Captura las horas y los gastos del proyecto. Luego calcula la cotización."}
        </p>
      )}
    </section>
  );
}
