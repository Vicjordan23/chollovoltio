/** Banda informativa: en Voltio los precios se revisan a lo largo del día (cada 30 min, de 8 a 23 h). */
export function CuentaAtrasPrecios() {
  return (
    <div className="cuenta-banda">
      <div className="cuenta-banda-fila">
        <span className="cuenta-banda-texto">
          <span aria-hidden>⏱</span>
          Revisamos los precios
        </span>
        <span className="cuenta-fomo-reloj">varias veces al día</span>
      </div>
    </div>
  );
}
