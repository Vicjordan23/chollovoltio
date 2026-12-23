/** Banda informativa: el catálogo de Amazon se consulta una vez al día, sobre las 8:00 (actualizar.yml). */
export function CuentaAtrasPrecios() {
  return (
    <div className="cuenta-banda">
      <div className="cuenta-banda-fila">
        <span className="cuenta-banda-texto">
          <span aria-hidden>⏱</span>
          Revisamos los precios
        </span>
        <span className="cuenta-fomo-reloj">cada día, sobre las 8:00</span>
      </div>
    </div>
  );
}
