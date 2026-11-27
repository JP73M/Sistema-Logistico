
/* =====================================================
   DiloUI - Modal v1.3.5
   ===================================================== */

document.body.insertAdjacentHTML("beforeend", `

    <div id="diloModalOverlay" class="dilo-overlay">

        <div class="dilo-modal">

            <div id="diloIcono" class="dilo-icono"></div>

            <h2 id="diloTitulo"></h2>

            <p id="diloMensaje"></p>

            <div id="diloBotones" class="dilo-botones">
            </div>

        </div>

    </div>

`);

/* =====================================================
   REFERENCIAS DOM
   ===================================================== */

const overlay = document.querySelector("#diloModalOverlay");

// ==========================================
// COMUNICACIÓN DE ALERTAS MEDIANTE IPC
// ==========================================

const canalAlertasTV = {

    postMessage(datos) {

        if (!window.diloTV?.enviar) {

            console.error(
                "DiloScan: comunicación de alertas TV no disponible."
            );

            return;

        }

        window.diloTV.enviar(datos);

    }

};

const icono = document.querySelector("#diloIcono");
const titulo = document.querySelector("#diloTitulo");
const mensaje = document.querySelector("#diloMensaje");
const botones = document.querySelector("#diloBotones");

/* =====================================================
   TIPOS DE MODAL
   ===================================================== */

const tiposModal = {

    success: {
        icono: "success.svg",
        fondo: "#DCFCE7"
    },

    error: {
        icono: "error.svg",
        fondo: "#FEE2E2"
    },

    warning: {
        icono: "warning.svg",
        fondo: "#FEF3C7"
    },

    info: {
        icono: "info.svg",
        fondo: "#DBEAFE"
    },

    confirm: {
        icono: "info.svg",
        fondo: "#DBEAFE"
    }

};

/* =====================================================
   PREFERENCIAS DE CONFIGURACIÓN
   ===================================================== */

function obtenerConfiguracionModal() {

    try {

        return JSON.parse(
            localStorage.getItem("configuracionDiloScan")
        ) || {};

    } catch (error) {

        console.error(
            "Error leyendo configuración:",
            error
        );

        return {};

    }

}

/* =====================================================
   CONTROL DE SONIDOS
   ===================================================== */

function reproducirSonidoModal(tipo) {

    if (!window.DiloSonidos) return;

    if (tipo === "success") {

        window.DiloSonidos.confirmacion();

    }

    if (tipo === "error" || tipo === "warning") {

        window.DiloSonidos.error();

    }

}

/* =====================================================
   CARGAR ICONO
   ===================================================== */

function cargarIcono(tipo) {

    const actual =
        tiposModal[tipo] || tiposModal.info;

    icono.innerHTML = `
        <img src="../assets/img/icons/modal/${actual.icono}">
    `;

    icono.style.background = actual.fondo;

}

/* =====================================================
   CREAR BOTONES
   ===================================================== */

function crearBotones(tipo) {

    if (tipo === "confirm") {

        botones.innerHTML = `

            <button
                id="btnCancelarModal"
                class="btn-secundario">

                Cancelar

            </button>

            <button
                id="btnAceptarModal"
                class="btn-principal">

                Nuevo lote

            </button>

        `;

    } else {

        botones.innerHTML = `

            <button
                id="btnAceptarModal"
                class="btn-principal">

                Aceptar

            </button>

        `;

    }

}

/* =====================================================
   CONECTAR EVENTOS
   ===================================================== */

function conectarEventos(callback) {

    const btnAceptar =
        document.querySelector("#btnAceptarModal");

    const btnCancelar =
        document.querySelector("#btnCancelarModal");

    if (btnCancelar) {

        btnCancelar.onclick = () => {

            DiloUI.modal.cerrar();

        };

    }

    if (btnAceptar) {

        btnAceptar.onclick = () => {

            if (typeof callback === "function") {

                callback();

            }

            DiloUI.modal.cerrar();

        };

    }

}

/* =====================================================
   SINCRONIZAR ALERTAS CON LA TV
   ===================================================== */

function sincronizarAlertaTV(
    tipo,
    tituloTexto,
    mensajeTexto
) {

    if (tipo !== "error" && tipo !== "warning") {

        return;

    }

    const config = obtenerConfiguracionModal();

    if (config.tv?.mostrarErrores === false) {

        canalAlertasTV.postMessage({

            tipo: "cerrarAlerta"

        });

        return;

    }

    canalAlertasTV.postMessage({

        tipo: "alerta",

        categoria: tipo,

        titulo: tituloTexto,

        mensaje: mensajeTexto

    });

}

/* =====================================================
   DILO UI
   ===================================================== */

const DiloUI = {

    modal: {

        success(titulo, mensaje) {

            this.mostrar(
                "success",
                titulo,
                mensaje
            );

        },

        error(titulo, mensaje) {

            this.mostrar(
                "error",
                titulo,
                mensaje
            );

        },

        warning(titulo, mensaje) {

            this.mostrar(
                "warning",
                titulo,
                mensaje
            );

        },

        info(titulo, mensaje) {

            this.mostrar(
                "info",
                titulo,
                mensaje
            );

        },

        confirm(titulo, mensaje, callback) {

            this.mostrar(
                "confirm",
                titulo,
                mensaje,
                callback
            );

        },

        mostrar(
            tipo,
            tituloTexto,
            mensajeTexto,
            callback = null
        ) {

            overlay.style.display = "flex";

            titulo.textContent = tituloTexto;

            mensaje.textContent = mensajeTexto;

            cargarIcono(tipo);

            crearBotones(tipo);

            conectarEventos(callback);

            /* ==================================
               REPRODUCIR SONIDO
               ================================== */

            reproducirSonidoModal(tipo);

            /* ==================================
               SINCRONIZAR CON LA TV
               ================================== */

            sincronizarAlertaTV(
                tipo,
                tituloTexto,
                mensajeTexto
            );

        },

        cerrar() {

            canalAlertasTV.postMessage({

                tipo: "cerrarAlerta"

            });

            overlay.style.display = "none";

        }

    }

};

/* =====================================================
   INICIALIZACIÓN
   ===================================================== */

console.log("DiloUI Modal v1.3.5 cargado");
