export function Imprenta() {
  return (
    <div aria-hidden="true" className="mt-space-4 flex justify-center lg:mt-space-3">
      <div className="inicio-imprenta relative aspect-[2172/398] w-[147vw] max-w-[800px] shrink-0 overflow-hidden lg:w-[calc(100%+12px)] lg:max-w-none">
        <span className="inicio-imprenta-marco" />
        <span className="inicio-imprenta-grupo inicio-imprenta-izquierda" />
        <span className="inicio-imprenta-grupo inicio-imprenta-centro" />
        <span className="inicio-imprenta-grupo inicio-imprenta-derecha" />
      </div>
    </div>
  );
}
