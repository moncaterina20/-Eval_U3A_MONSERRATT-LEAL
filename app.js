const TICKET_API = "F8537A18-6766-4DEF-9E59-426B4FEE2844";
const URL_LICITACIONES = "https://api.mercadopublico.cl/servicios/v1/publico/licitaciones.json";

const formularioBusqueda = document.querySelector("#searchForm");
const campoFecha = document.querySelector("#dateInput");
const campoEstado = document.querySelector("#statusInput");
const campoFiltro = document.querySelector("#filterInput");
const botonLimpiar = document.querySelector("#clearButton");
const contenedorResultados = document.querySelector("#results");
const mensajeEstado = document.querySelector("#statusMessage");
const contadorTotal = document.querySelector("#totalCount");
const contadorVisible = document.querySelector("#visibleCount");
const etiquetaOrigen = document.querySelector("#sourceLabel");
const ventanaDetalle = document.querySelector("#detailDialog");
const tituloDetalle = document.querySelector("#dialogTitle");
const contenidoDetalle = document.querySelector("#dialogContent");
const botonCerrarDetalle = document.querySelector("#closeDialog");

let listaLicitaciones = [];

const datosDeEjemplo = [
  {
    CodigoExterno: "1057498-12-LQ26",
    Nombre: "Servicio de soporte computacional para establecimiento educacional",
    Estado: "Publicada",
    FechaCierre: "2026-06-20T15:00:00",
    Comprador: { NombreOrganismo: "Municipalidad de Santiago" },
    Descripcion: "Contratación de soporte técnico, mantención preventiva y asistencia a usuarios.",
    MontoEstimado: 18500000,
  },
  {
    CodigoExterno: "2785-44-LE26",
    Nombre: "Compra de mobiliario para oficinas administrativas",
    Estado: "Publicada",
    FechaCierre: "2026-06-18T12:30:00",
    Comprador: { NombreOrganismo: "Servicio de Salud Metropolitano" },
    Descripcion: "Adquisición de escritorios, sillas ergonómicas y archivadores.",
    MontoEstimado: 9200000,
  },
  {
    CodigoExterno: "4127-9-LP26",
    Nombre: "Implementación de plataforma web institucional",
    Estado: "Publicada",
    FechaCierre: "2026-06-24T16:00:00",
    Comprador: { NombreOrganismo: "Gobierno Regional" },
    Descripcion: "Diseño, desarrollo y puesta en marcha de sitio web informativo.",
    MontoEstimado: 32000000,
  },
];

function dejarFechaDeHoy() {
  const hoy = new Date();
  const fechaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000);
  campoFecha.value = fechaLocal.toISOString().slice(0, 10);
}

function prepararFechaParaApi(fechaSeleccionada) {
  const [anio, mes, dia] = fechaSeleccionada.split("-");
  return `${dia}${mes}${anio}`;
}

function mostrarFecha(fecha) {
  if (!fecha) return "Sin fecha";

  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(fecha));
}

function mostrarMonto(monto) {
  if (!monto || Number(monto) === 0) return "No informado";

  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(monto);
}

function limpiarTexto(texto) {
  return String(texto || "").toLowerCase().trim();
}

async function buscarLicitaciones() {
  const fecha = prepararFechaParaApi(campoFecha.value);
  const estado = campoEstado.value;
  const url = `${URL_LICITACIONES}?fecha=${fecha}&estado=${estado}&ticket=${TICKET_API}`;

  mensajeEstado.textContent = "Estamos buscando las licitaciones...";
  contenedorResultados.innerHTML = '<p class="estado-vacio">Cargando resultados...</p>';

  try {
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error("La API no respondió correctamente.");
    }

    const datos = await respuesta.json();
    listaLicitaciones = Array.isArray(datos.Listado) ? datos.Listado : [];
    etiquetaOrigen.textContent = "API";
    mensajeEstado.textContent = `Estos son los resultados para el día ${campoFecha.value}.`;
  } catch (error) {
    listaLicitaciones = datosDeEjemplo;
    etiquetaOrigen.textContent = "Demo";
    mensajeEstado.innerHTML = '<span class="aviso">No logramos conectar con la API en este momento, así que dejamos algunos datos de ejemplo para probar la página.</span>';
  }

  mostrarResultados();
}

function mostrarResultados() {
  const textoBuscado = limpiarTexto(campoFiltro.value);
  const licitacionesFiltradas = listaLicitaciones.filter((licitacion) => {
    const comprador = licitacion.Comprador?.NombreOrganismo || "";
    const textoParaBuscar = `${licitacion.CodigoExterno} ${licitacion.Nombre} ${comprador}`;
    return limpiarTexto(textoParaBuscar).includes(textoBuscado);
  });

  contadorTotal.textContent = listaLicitaciones.length;
  contadorVisible.textContent = licitacionesFiltradas.length;

  if (licitacionesFiltradas.length === 0) {
    contenedorResultados.innerHTML = '<p class="estado-vacio">No encontramos licitaciones que coincidan con esta búsqueda.</p>';
    return;
  }

  contenedorResultados.innerHTML = licitacionesFiltradas.map((licitacion, posicion) => {
    const comprador = licitacion.Comprador?.NombreOrganismo || "Comprador no informado";

    return `
      <article class="tarjeta-resultado">
        <span class="codigo-tarjeta">${licitacion.CodigoExterno || "Sin código"}</span>
        <h3>${licitacion.Nombre || "Licitación sin nombre"}</h3>
        <ul class="datos-tarjeta">
          <li><strong>Estado:</strong> ${licitacion.Estado || "No informado"}</li>
          <li><strong>Comprador:</strong> ${comprador}</li>
          <li><strong>Cierre:</strong> ${mostrarFecha(licitacion.FechaCierre)}</li>
          <li><strong>Monto:</strong> ${mostrarMonto(licitacion.MontoEstimado)}</li>
        </ul>
        <button type="button" data-posicion="${posicion}">Revisar detalle</button>
      </article>
    `;
  }).join("");

  document.querySelectorAll(".tarjeta-resultado button").forEach((boton) => {
    boton.addEventListener("click", () => {
      const posicion = Number(boton.dataset.posicion);
      abrirDetalle(licitacionesFiltradas[posicion]);
    });
  });
}

function abrirDetalle(licitacion) {
  const comprador = licitacion.Comprador?.NombreOrganismo || "No informado";
  const codigo = licitacion.CodigoExterno || "";

  tituloDetalle.textContent = licitacion.Nombre || "Detalle de la licitación";
  contenidoDetalle.innerHTML = `
    <p><strong>Código:</strong> ${codigo || "No informado"}</p>
    <p><strong>Estado:</strong> ${licitacion.Estado || "No informado"}</p>
    <p><strong>Comprador:</strong> ${comprador}</p>
    <p><strong>Fecha de cierre:</strong> ${mostrarFecha(licitacion.FechaCierre)}</p>
    <p><strong>Monto estimado:</strong> ${mostrarMonto(licitacion.MontoEstimado)}</p>
    <p><strong>Descripción:</strong> ${licitacion.Descripcion || "No hay una descripción disponible para esta licitación."}</p>
    ${codigo ? `<p><a href="https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?qs=${codigo}" target="_blank" rel="noreferrer">Ver publicación en Mercado Público</a></p>` : ""}
  `;
  ventanaDetalle.showModal();
}

formularioBusqueda.addEventListener("submit", (event) => {
  event.preventDefault();
  buscarLicitaciones();
});

campoFiltro.addEventListener("input", mostrarResultados);

botonLimpiar.addEventListener("click", () => {
  campoFiltro.value = "";
  mostrarResultados();
});

botonCerrarDetalle.addEventListener("click", () => ventanaDetalle.close());

dejarFechaDeHoy();
buscarLicitaciones();
