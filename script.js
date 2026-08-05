function calcular() {
    const tiempoHoras = parseFloat(document.getElementById("tiempoHoras").value);
    const cantidadFiguras = parseFloat(document.getElementById("cantidadFiguras").value);

    const filamentoTotal = parseFloat(document.getElementById("filamentoTotal").value);
    const costoFilamento = parseFloat(document.getElementById("costoFilamento").value);

    const purgas = parseFloat(document.getElementById("purgas").value);

    const consumoW = parseFloat(document.getElementById("consumoW").value);
    const costoKwh = parseFloat(document.getElementById("costoKwh").value);

    const insumos = parseFloat(document.getElementById("insumos").value);

    const vidaUtil = parseFloat(document.getElementById("vidaUtil").value);
    const refacciones = parseFloat(document.getElementById("refacciones").value);

    const margen = parseFloat(document.getElementById("margen").value) / 100;

    // Cálculos
    const tiempoPorFigura = tiempoHoras / cantidadFiguras;

    const filamentoPorFigura = filamentoTotal / cantidadFiguras;
    const costoMaterial = filamentoPorFigura * (costoFilamento / 1000);

    const costoPurgas = (purgas * (costoFilamento / 1000)) / cantidadFiguras;

    const consumoKw = consumoW / 1000;
    const costoElectricidad = consumoKw * tiempoPorFigura * costoKwh;

    const costoDepreciacion = (refacciones / vidaUtil) * tiempoPorFigura;

    let subtotal = costoMaterial + costoPurgas + costoElectricidad + insumos + costoDepreciacion;

    let totalFinal = subtotal * (1 + margen);

    document.getElementById("resultado").innerHTML = `
        <strong>Costo por figura:</strong> $${totalFinal.toFixed(4)} USD<br><br>
        <strong>Desglose:</strong><br>
        Material: $${costoMaterial.toFixed(4)}<br>
        Purgas: $${costoPurgas.toFixed(4)}<br>
        Electricidad: $${costoElectricidad.toFixed(4)}<br>
        Depreciación máquina: $${costoDepreciacion.toFixed(4)}<br>
        Insumos extra: $${insumos.toFixed(4)}<br>
        Margen aplicado: ${(margen * 100).toFixed(0)}%
    `;
}
