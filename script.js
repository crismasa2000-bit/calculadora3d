// Utilidades básicas
function getRadioValue(name) {
    const radios = document.getElementsByName(name);
    for (let r of radios) {
        if (r.checked) return r.value;
    }
    return null;
}

function actualizarMonedaLabels() {
    const moneda = document.getElementById("moneda").value;
    document.getElementById("moneda-kwh").textContent = moneda;
    document.getElementById("moneda-filamento").textContent = moneda;
    document.getElementById("moneda-refacciones").textContent = moneda;
    document.getElementById("moneda-insumos").textContent = moneda;
    document.getElementById("moneda-tienda").textContent = moneda;
}

// Impresoras
function actualizarConsumoPorImpresora() {
    const impresora = document.getElementById("impresora").value;
    const inputConsumo = document.getElementById("consumoW");

    const mapa = {
        "ender3": 270,
        "a1mini": 150,
        "kobra2neo": 400,
        "neptune4pro": 310,
        "prusaMK3S": 120,
        "k1max": 1000,
        "qidiPlus4": 850
    };

    if (impresora === "custom") return;
    if (mapa[impresora]) {
        inputConsumo.value = mapa[impresora];
    }
}

// Mostrar/ocultar modo unidad/lote
function actualizarModo() {
    const modo = getRadioValue("modo");
    const tiempoLote = document.getElementById("tiempo-lote");
    const tiempoUnidad = document.getElementById("tiempo-unidad");
    const materialLote = document.getElementById("material-lote");
    const materialUnidad = document.getElementById("material-unidad");

    if (modo === "lote") {
        tiempoLote.classList.remove("hidden");
        materialLote.classList.remove("hidden");
        tiempoUnidad.classList.add("hidden");
        materialUnidad.classList.add("hidden");
    } else {
        tiempoUnidad.classList.remove("hidden");
        materialUnidad.classList.remove("hidden");
        tiempoLote.classList.add("hidden");
        materialLote.classList.add("hidden");
    }

    actualizarDescripcionMultiplicador();
    actualizarDescripcionPorcentaje();
}

// Ganancia: descripciones
function actualizarDescripcionMultiplicador() {
    const modo = getRadioValue("modo");
    const mult = parseFloat(document.getElementById("multiplicador").value || 0);
    const p = document.getElementById("descripcionMultiplicador");

    let texto = "";

    if (modo === "unidad") {
        if (mult === 3) texto = "x3: precio mayorista (más de una unidad).";
        else if (mult === 4) texto = "x4: precio minorista (una sola unidad).";
        else if (mult === 5) texto = "x5: precio típico de llavero.";
        else if (mult === 6) texto = "x6: diseños únicos o piezas con mucho tiempo de modelado.";
        else if (mult >= 2 && mult <= 99) texto = "Multiplicador personalizado según lo que quieras ganar.";
    } else {
        if (mult === 10) texto = "x10: ganancia baja pero saludable para producción en masa.";
        else if (mult === 12) texto = "x12: buen precio para figuras no tan pequeñas.";
        else if (mult === 14) texto = "x14: precio adecuado para impresiones en masa.";
        else if (mult === 16) texto = "x16: precio perfecto para piezas miniatura en masa.";
        else if (mult >= 2 && mult <= 99) texto = "Multiplicador personalizado para lotes.";
    }

    p.textContent = texto;
}

function actualizarDescripcionPorcentaje() {
    const porc = parseFloat(document.getElementById("porcentajeGanancia").value || 0);
    const p = document.getElementById("descripcionPorcentaje");

    let texto = "";

    if (porc === 20) texto = "20%: ganancia baja.";
    else if (porc === 30) texto = "30%: buena ganancia para figuras o decoraciones medianas.";
    else if (porc === 40) texto = "40%: excelente ganancia para artículos con mucho trabajo o gran tamaño.";
    else if (porc === 50 || porc === 60 || porc === 70)
        texto = "Margen excelente para figuras totalmente personalizadas o encargos complejos.";
    else if (porc >= 10 && porc <= 300)
        texto = "Porcentaje personalizado. Úsalo preferentemente para piezas individuales.";

    p.textContent = texto;
}

// Mostrar/ocultar modo de ganancia
function actualizarModoGanancia() {
    const modoG = getRadioValue("modoGanancia");
    const divMult = document.getElementById("ganancia-multiplicador");
    const divPorc = document.getElementById("ganancia-porcentaje");

    if (modoG === "multiplicador") {
        divMult.classList.remove("hidden");
        divPorc.classList.add("hidden");
    } else {
        divPorc.classList.remove("hidden");
        divMult.classList.add("hidden");
    }
}

// Cálculo principal
function calcular() {
    const moneda = document.getElementById("moneda").value;
    const modo = getRadioValue("modo");
    const modoGanancia = getRadioValue("modoGanancia");

    // Tiempo
    let tiempoPorFiguraHoras = 0;

    if (modo === "lote") {
        const hL = parseFloat(document.getElementById("tiempoHorasLote").value || 0);
        const mL = parseFloat(document.getElementById("tiempoMinLote").value || 0);
        const cant = parseFloat(document.getElementById("cantidadFigurasLote").value || 1);

        const horasTotales = hL + mL / 60;
        tiempoPorFiguraHoras = horasTotales / cant;
    } else {
        const hU = parseFloat(document.getElementById("tiempoHorasUnidad").value || 0);
        const mU = parseFloat(document.getElementById("tiempoMinUnidad").value || 0);
        tiempoPorFiguraHoras = hU + mU / 60;
    }

    // Material
    const costoFilamentoKg = parseFloat(document.getElementById("costoFilamento").value || 0);

    let filamentoPorFigura = 0;
    let purgasPorFigura = 0;

    if (modo === "lote") {
        const filTotal = parseFloat(document.getElementById("filamentoTotalLote").value || 0);
        const purgasLote = parseFloat(document.getElementById("purgasLote").value || 0);
        const cant = parseFloat(document.getElementById("cantidadFigurasLote").value || 1);

        filamentoPorFigura = filTotal / cant;
        purgasPorFigura = purgasLote / cant;
    } else {
        filamentoPorFigura = parseFloat(document.getElementById("filamentoUnidad").value || 0);
        purgasPorFigura = parseFloat(document.getElementById("purgasUnidad").value || 0);
    }

    const costoPorGramo = costoFilamentoKg / 1000;
    const costoMaterial = filamentoPorFigura * costoPorGramo;
    const costoPurgas = purgasPorFigura * costoPorGramo;

    // Electricidad
    const consumoW = parseFloat(document.getElementById("consumoW").value || 0);
    const costoKwh = parseFloat(document.getElementById("costoKwh").value || 0);
    const consumoKw = consumoW / 1000;
    const costoElectricidad = consumoKw * tiempoPorFiguraHoras * costoKwh;

    // Depreciación máquina
    const vidaUtil = parseFloat(document.getElementById("vidaUtil").value || 1);
    const refacciones = parseFloat(document.getElementById("refacciones").value || 0);
    const costoDepreciacionPorHora = refacciones / vidaUtil;
    const costoDepreciacion = costoDepreciacionPorHora * tiempoPorFiguraHoras;

    // Insumos extra
    const insumos = parseFloat(document.getElementById("insumos").value || 0);

    // Margen de error
    const margen = parseFloat(document.getElementById("margen").value || 0) / 100;

    // Subtotales
    const costoProduccionBase = costoMaterial + costoPurgas + costoElectricidad + costoDepreciacion;
    const costoProduccionConInsumos = costoProduccionBase + insumos;
    const costoProduccionConMargen = costoProduccionConInsumos * (1 + margen);

    // Ganancia bruta
    let precioConGananciaBruta = 0;
    let porcentajeGananciaSobrePrecio = 0;

    if (modoGanancia === "multiplicador") {
        const mult = parseFloat(document.getElementById("multiplicador").value || 1);
        precioConGananciaBruta = costoProduccionConMargen * mult;
        porcentajeGananciaSobrePrecio =
            ((precioConGananciaBruta - costoProduccionConMargen) / precioConGananciaBruta) * 100;
    } else {
        const porcG = parseFloat(document.getElementById("porcentajeGanancia").value || 0) / 100;
        precioConGananciaBruta = costoProduccionConMargen * (1 + porcG);
        porcentajeGananciaSobrePrecio =
            (porcG / (1 + porcG)) * 100;
    }

    // Comisión plataforma / tienda
    const comisionPlataforma = parseFloat(document.getElementById("comisionPlataforma").value || 0) / 100;
    const costoTiendaMensual = parseFloat(document.getElementById("costoTiendaMensual").value || 0);
    const ventasMensuales = parseFloat(document.getElementById("ventasMensuales").value || 1);

    const costoComisionPlataforma = precioConGananciaBruta * comisionPlataforma;
    const costoTiendaPorFigura = ventasMensuales > 0 ? (costoTiendaMensual / ventasMensuales) : 0;

    // Ganancia neta
    const gananciaNeta = precioConGananciaBruta
        - costoProduccionConMargen
        - costoComisionPlataforma
        - costoTiendaPorFigura;

    // Redondeo final para precio
    const precioFinalRedondeado = precioConGananciaBruta.toFixed(2);

    const res = document.getElementById("resultado");
    res.innerHTML = `
        <strong>Moneda:</strong> ${moneda}<br><br>

        <strong>Costo de producción base por figura:</strong> ${costoProduccionBase.toFixed(4)} ${moneda}<br>
        <strong>Costo de producción + insumos:</strong> ${costoProduccionConInsumos.toFixed(4)} ${moneda}<br>
        <strong>Costo de producción con margen de error:</strong> ${costoProduccionConMargen.toFixed(4)} ${moneda}<br><br>

        <strong>Precio con ganancia bruta:</strong> ${precioConGananciaBruta.toFixed(4)} ${moneda}<br>
        <strong>Precio final (redondeado):</strong> ${precioFinalRedondeado} ${moneda}<br>
        <strong>Porcentaje de ganancia sobre el precio:</strong> ${porcentajeGananciaSobrePrecio.toFixed(2)}%<br><br>

        <strong>Comisión plataforma:</strong> ${costoComisionPlataforma.toFixed(4)} ${moneda}<br>
        <strong>Costo tienda por figura:</strong> ${costoTiendaPorFigura.toFixed(4)} ${moneda}<br><br>

        <strong>Ganancia neta por figura:</strong> ${gananciaNeta.toFixed(4)} ${moneda}<br><br>

        <strong>Desglose interno:</strong><br>
        Material: ${costoMaterial.toFixed(4)} ${moneda}<br>
        Purgas: ${costoPurgas.toFixed(4)} ${moneda}<br>
        Electricidad: ${costoElectricidad.toFixed(4)} ${moneda}<br>
        Depreciación máquina: ${costoDepreciacion.toFixed(4)} ${moneda}<br>
        Insumos extra: ${insumos.toFixed(4)} ${moneda}<br>
        Margen de error aplicado: ${(margen * 100).toFixed(2)}%<br>
        Comisión plataforma: ${(comisionPlataforma * 100).toFixed(2)}%<br>
    `;
}

// Configuraciones (LocalStorage)
const STORAGE_KEY = "calculadora3d_configs";

function cargarListaConfigs() {
    const select = document.getElementById("listaConfigs");
    select.innerHTML = `<option value="">(Ninguna)</option>`;
    const configs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    configs.forEach((c, idx) => {
        const opt = document.createElement("option");
        opt.value = idx;
        opt.textContent = c.nombre;
        select.appendChild(opt);
    });
}

function obtenerEstadoActual() {
    return {
        nombre: document.getElementById("nombreConfig").value || "Sin nombre",
        moneda: document.getElementById("moneda").value,
        modo: getRadioValue("modo"),
        tiempoHorasLote: document.getElementById("tiempoHorasLote").value,
        tiempoMinLote: document.getElementById("tiempoMinLote").value,
        cantidadFigurasLote: document.getElementById("cantidadFigurasLote").value,
        tiempoHorasUnidad: document.getElementById("tiempoHorasUnidad").value,
        tiempoMinUnidad: document.getElementById("tiempoMinUnidad").value,
        impresora: document.getElementById("impresora").value,
        consumoW: document.getElementById("consumoW").value,
        costoKwh: document.getElementById("costoKwh").value,
        filamentoTotalLote: document.getElementById("filamentoTotalLote").value,
        purgasLote: document.getElementById("purgasLote").value,
        filamentoUnidad: document.getElementById("filamentoUnidad").value,
        purgasUnidad: document.getElementById("purgasUnidad").value,
        costoFilamento: document.getElementById("costoFilamento").value,
        vidaUtil: document.getElementById("vidaUtil").value,
        refacciones: document.getElementById("refacciones").value,
        insumos: document.getElementById("insumos").value,
        margen: document.getElementById("margen").value,
        modoGanancia: getRadioValue("modoGanancia"),
        multiplicador: document.getElementById("multiplicador").value,
        porcentajeGanancia: document.getElementById("porcentajeGanancia").value,
        comisionPlataforma: document.getElementById("comisionPlataforma").value,
        costoTiendaMensual: document.getElementById("costoTiendaMensual").value,
        ventasMensuales: document.getElementById("ventasMensuales").value
    };
}

function aplicarEstado(config) {
    document.getElementById("moneda").value = config.moneda;
    actualizarMonedaLabels();

    // modo
    const modoRadios = document.getElementsByName("modo");
    for (let r of modoRadios) {
        r.checked = (r.value === config.modo);
    }
    actualizarModo();

    document.getElementById("tiempoHorasLote").value = config.tiempoHorasLote;
    document.getElementById("tiempoMinLote").value = config.tiempoMinLote;
    document.getElementById("cantidadFigurasLote").value = config.cantidadFigurasLote;
    document.getElementById("tiempoHorasUnidad").value = config.tiempoHorasUnidad;
    document.getElementById("tiempoMinUnidad").value = config.tiempoMinUnidad;

    document.getElementById("impresora").value = config.impresora;
    document.getElementById("consumoW").value = config.consumoW;
    document.getElementById("costoKwh").value = config.costoKwh;

    document.getElementById("filamentoTotalLote").value = config.filamentoTotalLote;
    document.getElementById("purgasLote").value = config.purgasLote;
    document.getElementById("filamentoUnidad").value = config.filamentoUnidad;
    document.getElementById("purgasUnidad").value = config.purgasUnidad;

    document.getElementById("costoFilamento").value = config.costoFilamento;
    document.getElementById("vidaUtil").value = config.vidaUtil;
    document.getElementById("refacciones").value = config.refacciones;
    document.getElementById("insumos").value = config.insumos;
    document.getElementById("margen").value = config.margen;

    const modoGananciaRadios = document.getElementsByName("modoGanancia");
    for (let r of modoGananciaRadios) {
        r.checked = (r.value === config.modoGanancia);
    }
    actualizarModoGanancia();

    document.getElementById("multiplicador").value = config.multiplicador;
    document.getElementById("porcentajeGanancia").value = config.porcentajeGanancia;
    actualizarDescripcionMultiplicador();
    actualizarDescripcionPorcentaje();

    document.getElementById("comisionPlataforma").value = config.comisionPlataforma;
    document.getElementById("costoTiendaMensual").value = config.costoTiendaMensual;
    document.getElementById("ventasMensuales").value = config.ventasMensuales;
}

function guardarConfig() {
    let configs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (configs.length >= 12) {
        alert("Ya tienes 12 configuraciones guardadas. Borra alguna para guardar otra.");
        return;
    }
    const estado = obtenerEstadoActual();
    configs.push(estado);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    cargarListaConfigs();
}

function cargarConfigSeleccionada() {
    const select = document.getElementById("listaConfigs");
    const idx = select.value;
    if (idx === "") return;
    const configs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const config = configs[parseInt(idx)];
    if (config) {
        aplicarEstado(config);
        document.getElementById("nombreConfig").value = config.nombre;
    }
}

function borrarConfigSeleccionada() {
    const select = document.getElementById("listaConfigs");
    const idx = select.value;
    if (idx === "") return;
    let configs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    configs.splice(parseInt(idx), 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    cargarListaConfigs();
}

// Eventos
window.addEventListener("DOMContentLoaded", () => {
    actualizarMonedaLabels();
    actualizarModo();
    actualizarModoGanancia();
    actualizarDescripcionMultiplicador();
    actualizarDescripcionPorcentaje();
    cargarListaConfigs();

    document.getElementById("moneda").addEventListener("change", actualizarMonedaLabels);
    document.getElementById("impresora").addEventListener("change", actualizarConsumoPorImpresora);

    const modoRadios = document.getElementsByName("modo");
    modoRadios.forEach(r => r.addEventListener("change", actualizarModo));

    const modoGananciaRadios = document.getElementsByName("modoGanancia");
    modoGananciaRadios.forEach(r => r.addEventListener("change", actualizarModoGanancia));

    document.getElementById("multiplicador").addEventListener("input", actualizarDescripcionMultiplicador);
    document.getElementById("porcentajeGanancia").addEventListener("input", actualizarDescripcionPorcentaje);

    document.getElementById("btnCalcular").addEventListener("click", calcular);

    document.getElementById("guardarConfig").addEventListener("click", guardarConfig);
    document.getElementById("cargarConfig").addEventListener("click", cargarConfigSeleccionada);
    document.getElementById("borrarConfig").addEventListener("click", borrarConfigSeleccionada);
});
