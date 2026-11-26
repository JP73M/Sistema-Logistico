
/* ==========================================
   DILOSCAN - CONFIGURACIÓN DEL SISTEMA
   Versión 1.3.5
========================================== */

(() => {

    "use strict";

    const CLAVE_CONFIG = "configuracionDiloScan";
    const CLAVE_SESION = "usuarioActivo";
    const CLAVE_USUARIOS = "usuarios";
    const CLAVE_RESPALDO = "ultimoRespaldoDiloScan";

    const $ = selector =>
        document.querySelector(selector);

    const elementos = {

        nombreSistema: $("#nombreSistema"),
        nombreEmpresa: $("#nombreEmpresa"),
        versionSistema: $("#versionSistema"),

        guardar: $("#btnGuardarConfiguracion"),
        mensaje: $("#mensajeConfiguracion"),

        puertoBascula: $("#puertoBascula"),
        velocidadBascula: $("#velocidadBascula"),
        estadoBascula: $("#estadoBascula"),
        pesoPrueba: $("#pesoPrueba"),

        conectarBascula: $("#btnConectarBascula"),
        desconectarBascula: $("#btnDesconectarBascula"),

        sonidoConfirmacion: $("#sonidoConfirmacion"),
        sonidoError: $("#sonidoError"),

        volumen: $("#volumenSonidos"),
        valorVolumen: $("#valorVolumen"),

        probarConfirmacion:
            $("#btnProbarSonidoConfirmacion"),

        probarError:
            $("#btnProbarSonidoError"),

        tvMostrarErrores: $("#tvMostrarErrores"),
        tvMostrarPeso: $("#tvMostrarPeso"),

        abrirTV: $("#btnAbrirTV"),

        totalUsuarios: $("#configTotalUsuarios"),
        ultimoRespaldo: $("#ultimoRespaldo"),

        exportarRespaldo: $("#btnExportarRespaldo"),
        restaurarRespaldo: $("#btnRestaurarRespaldo"),

        cerrarSesion: $("#btnCerrarSesion")

    };

    /* ======================================
       CONFIGURACIÓN PREDETERMINADA
    ====================================== */

    const configuracionDefault = {

        nombreSistema: "DiloScan",
        nombreEmpresa: "DILO GROUP",
        version: "1.3.5",

        bascula: {
            puerto: "COM3",
            velocidad: 9600
        },

        sonidos: {
            confirmacion: true,
            error: true,
            volumen: 100
        },

        tv: {
            mostrarErrores: true,
            mostrarPeso: true
        }

    };

    let temporizadorMensaje = null;
    

    const suscripciones = [];

    /* ======================================
       ALMACENAMIENTO LOCAL
    ====================================== */

    function leerJSON(clave, defecto) {

        try {

            const valor = localStorage.getItem(clave);

            return valor === null
                ? defecto
                : JSON.parse(valor);

        } catch (error) {

            console.error(
                "Error leyendo almacenamiento:",
                clave,
                error
            );

            return defecto;

        }

    }

    /* ======================================
       CONTROL DE ACCESO
    ====================================== */

    function verificarAcceso() {

        const sesion = leerJSON(
            CLAVE_SESION,
            null
        );

        if (!sesion) {

            window.location.replace("login.html");

            return false;

        }

        const usuarios = leerJSON(
            CLAVE_USUARIOS,
            []
        );

        const cuenta = Array.isArray(usuarios)
            ? usuarios.find(
                u => u.usuario === sesion.usuario
            )
            : null;

        if (!cuenta || cuenta.estado === "inactivo") {

            localStorage.removeItem(CLAVE_SESION);

            window.location.replace("login.html");

            return false;

        }

        if (cuenta.usuario !== "juan") {

            window.location.replace("dashboard.html");

            return false;

        }

        return true;

    }

    /* ======================================
       OBTENER CONFIGURACIÓN
    ====================================== */

    function obtenerConfiguracion() {

        const guardada = leerJSON(
            CLAVE_CONFIG,
            {}
        ) || {};

        return {

            ...configuracionDefault,
            ...guardada,

            bascula: {
                ...configuracionDefault.bascula
            },

            sonidos: {
                ...configuracionDefault.sonidos,
                ...guardada.sonidos
            },

            tv: {
                ...configuracionDefault.tv,
                ...guardada.tv
            }

        };

    }

    /* ======================================
       CARGAR CONFIGURACIÓN
    ====================================== */

    function cargarConfiguracion() {

        const config = obtenerConfiguracion();

        elementos.nombreSistema.value =
            configuracionDefault.nombreSistema;

        elementos.nombreEmpresa.value =
            config.nombreEmpresa;

        elementos.versionSistema.value =
            configuracionDefault.version;

        elementos.puertoBascula.value =
            config.bascula.puerto;

        elementos.velocidadBascula.value =
            config.bascula.velocidad;

        elementos.sonidoConfirmacion.checked =
            config.sonidos.confirmacion;

        elementos.sonidoError.checked =
            config.sonidos.error;

        const volumen = Number(
            config.sonidos.volumen
        );

        elementos.volumen.value =
            Number.isFinite(volumen)
                ? Math.max(0, Math.min(100, volumen))
                : 100;

        elementos.tvMostrarErrores.checked =
            config.tv.mostrarErrores;

        elementos.tvMostrarPeso.checked =
            config.tv.mostrarPeso;

        actualizarVolumen();
        actualizarDatos();

    }

    /* ======================================
       GUARDAR CONFIGURACIÓN
    ====================================== */

    function guardarConfiguracion() {

        if (!verificarAcceso()) return;

        const nombreEmpresa =
            elementos.nombreEmpresa.value.trim();

        if (!nombreEmpresa) {

            mostrarMensaje(
                "Ingresa el nombre de la empresa.",
                "error"
            );

            elementos.nombreEmpresa.focus();

            return;

        }

        const config = {

            nombreSistema: "DiloScan",

            nombreEmpresa,

            version: configuracionDefault.version,

            bascula: {
                puerto: "COM3",
                velocidad: 9600
            },

            sonidos: {

                confirmacion:
                    elementos.sonidoConfirmacion.checked,

                error:
                    elementos.sonidoError.checked,

                volumen:
                    Number(elementos.volumen.value)

            },

            tv: {

                mostrarErrores:
                    elementos.tvMostrarErrores.checked,

                mostrarPeso:
                    elementos.tvMostrarPeso.checked

            },

            ultimaModificacion:
                new Date().toISOString()

        };

        try {

            localStorage.setItem(
                CLAVE_CONFIG,
                JSON.stringify(config)
            );

            mostrarMensaje(
                "Preferencias guardadas correctamente.",
                "exito"
            );

        } catch (error) {

            mostrarMensaje(
                "No se pudo guardar la configuración.",
                "error"
            );

            console.error(error);

        }

    }

    /* ======================================
       MENSAJES DEL SISTEMA
    ====================================== */

    function mostrarMensaje(
        mensaje,
        tipo = "info"
    ) {

        clearTimeout(temporizadorMensaje);

        elementos.mensaje.textContent = mensaje;

        elementos.mensaje.className =
            `config-mensaje visible ${tipo}`;

        elementos.mensaje.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

        temporizadorMensaje = setTimeout(() => {

            elementos.mensaje.className =
                "config-mensaje";

            elementos.mensaje.textContent = "";

        }, 6000);

    }

    /* ======================================
       ESTADO DE LA BÁSCULA
    ====================================== */

    function actualizarEstadoBascula(estado) {

            const estados = {

                conectada: "Conectada",
                desconectada: "Desconectada",
                conectando: "Conectando...",
                error: "Error de conexión",
                desconocido: "Sin verificar"

            };

            const estadoValido =
                Object.hasOwn(estados, estado)
                    ? estado
                    : "desconocido";

            elementos.estadoBascula.className =
                `config-estado ${estadoValido}`;

            elementos.estadoBascula.textContent =
                estados[estadoValido];

            if (estadoValido === "desconectada") {

                elementos.pesoPrueba.textContent = "--";

            }

        }

        /* ======================================
        CONECTAR BÁSCULA
        ====================================== */

        async function conectarBascula() {

            if (!verificarAcceso()) return;

            if (!window.diloBascula?.conectar) {

                mostrarMensaje(
                    "La conexión con Electron no está disponible.",
                    "error"
                );

                return;

            }

            elementos.conectarBascula.disabled = true;
            elementos.desconectarBascula.disabled = true;

            actualizarEstadoBascula("conectando");

            try {

                const resultado =
                    await window.diloBascula.conectar();

                if (resultado?.ok) {

                    actualizarEstadoBascula("conectada");

                    mostrarMensaje(
                        resultado.mensaje ||
                        "Báscula conectada correctamente.",
                        "exito"
                    );

                } else {

                    actualizarEstadoBascula("error");

                    mostrarMensaje(
                        resultado?.mensaje ||
                        "No se pudo conectar la báscula.",
                        "error"
                    );

                }

            } catch (error) {

                actualizarEstadoBascula("error");

                mostrarMensaje(
                    "Error conectando la báscula: " +
                    error.message,
                    "error"
                );

            } finally {

                elementos.conectarBascula.disabled = false;
                elementos.desconectarBascula.disabled = false;

            }

        }

        /* ======================================
        DESCONECTAR BÁSCULA
        ====================================== */

        async function desconectarBascula() {

            if (!verificarAcceso()) return;

            if (!window.diloBascula?.desconectar) {

                mostrarMensaje(
                    "La conexión con Electron no está disponible.",
                    "error"
                );

                return;

            }

            elementos.conectarBascula.disabled = true;
            elementos.desconectarBascula.disabled = true;

            try {

                const resultado =
                    await window.diloBascula.desconectar();

                if (resultado?.ok) {

                    actualizarEstadoBascula(
                        "desconectada"
                    );

                    mostrarMensaje(
                        resultado.mensaje ||
                        "Báscula desconectada.",
                        "exito"
                    );

                } else {

                    mostrarMensaje(
                        resultado?.mensaje ||
                        "No se pudo desconectar la báscula.",
                        "error"
                    );

                }

            } catch (error) {

                mostrarMensaje(
                    error.message,
                    "error"
                );

            } finally {

                elementos.conectarBascula.disabled = false;
                elementos.desconectarBascula.disabled = false;

            }

        }

        /* ======================================
        RECIBIR PESO DE LA BÁSCULA
        ====================================== */

        async function reproducirSonido(tipo) {

            if (!verificarAcceso()) return;

            const volumen = Number(elementos.volumen.value);

            if (volumen === 0) {

                mostrarMensaje(
                    "El volumen está en 0%.",
                    "info"
                );

                return;

            }

            if (!window.DiloSonidos) {

                mostrarMensaje(
                    "El módulo de sonidos no está disponible.",
                    "error"
                );

                return;

            }

            try {

                if (tipo === "confirmacion") {

                    await window.DiloSonidos.probarConfirmacion(volumen);

                } else {

                    await window.DiloSonidos.probarError(volumen);

                }

            } catch (error) {

                mostrarMensaje(
                    "No se pudo reproducir el sonido.",
                    "error"
                );

                console.error(error);

            }

        }
                /* ======================================
                CONTROL DE VOLUMEN
                ====================================== */

                function actualizarVolumen() {

                    elementos.valorVolumen.textContent =
                        `${elementos.volumen.value}%`;

                }

                /* ======================================
                SONIDOS DE PRUEBA
                ====================================== */

            async function reproducirSonido(tipo) {

                if (!verificarAcceso()) return;

                const volumen = Number(elementos.volumen.value);

                if (volumen === 0) {

                    mostrarMensaje(
                        "El volumen está en 0%.",
                        "info"
                    );

                    return;

                }

                if (!window.DiloSonidos) {

                    mostrarMensaje(
                        "El módulo de sonidos no está disponible.",
                        "error"
                    );

                    return;

                }

                try {

                    if (tipo === "confirmacion") {

                        await window.DiloSonidos.probarConfirmacion(volumen);

                    } else {

                        await window.DiloSonidos.probarError(volumen);

                    }

                } catch (error) {

                    mostrarMensaje(
                        "No se pudo reproducir el sonido.",
                        "error"
                    );

                    console.error(error);

                }

            }

    /* ======================================
       ABRIR PANTALLA TV
    ====================================== */

    async function abrirPantallaTV() {

        if (!verificarAcceso()) return;

        if (!window.diloBascula?.abrirTV) {

            mostrarMensaje(
                "La pantalla TV no está disponible.",
                "error"
            );

            return;

        }

        elementos.abrirTV.disabled = true;

        try {

            const resultado =
                await window.diloBascula.abrirTV();

            mostrarMensaje(

                resultado?.mensaje ||
                (
                    resultado?.ok
                        ? "Pantalla TV abierta."
                        : "No se pudo abrir la pantalla TV."
                ),

                resultado?.ok
                    ? "exito"
                    : "error"

            );

        } catch (error) {

            mostrarMensaje(
                "Error abriendo la pantalla TV.",
                "error"
            );

        } finally {

            elementos.abrirTV.disabled = false;

        }

    }

    /* ======================================
       INFORMACIÓN DE DATOS
    ====================================== */

    function actualizarDatos() {

        const usuarios = leerJSON(
            CLAVE_USUARIOS,
            []
        );

        elementos.totalUsuarios.textContent =
            Array.isArray(usuarios)
                ? usuarios.length
                : 0;

        const ultimo = localStorage.getItem(
            CLAVE_RESPALDO
        );

        if (ultimo) {

            const fecha = new Date(ultimo);

            elementos.ultimoRespaldo.textContent =
                Number.isNaN(fecha.getTime())
                    ? "Sin registro"
                    : fecha.toLocaleString("es-CO");

        } else {

            elementos.ultimoRespaldo.textContent =
                "Sin registro";

        }

    }

    /* ======================================
       EXPORTAR RESPALDO LOCAL
    ====================================== */

    function exportarRespaldo() {

        if (!verificarAcceso()) return;

        const confirmar = confirm(

            "Se exportarán los datos disponibles en " +
            "Local Storage, excepto usuarios y sesiones.\n\n" +

            "El archivo puede contener información " +
            "confidencial de la operación.\n\n" +

            "¿Deseas continuar?"

        );

        if (!confirmar) return;

        try {

            const datos = Object.create(null);

            const clavesExcluidas = [

                CLAVE_USUARIOS,
                CLAVE_SESION

            ];

            for (
                let i = 0;
                i < localStorage.length;
                i++
            ) {

                const clave = localStorage.key(i);

                if (
                    !clave ||
                    clavesExcluidas.includes(clave)
                ) {

                    continue;

                }

                datos[clave] =
                    localStorage.getItem(clave);

            }

            const fecha =
                new Date().toISOString();

            const respaldo = {

                sistema: "DiloScan",

                version: configuracionDefault.version,

                tipo: "respaldo-local",

                fecha,

                totalRegistros:
                    Object.keys(datos).length,

                datos

            };

            const archivo = new Blob(

                [
                    JSON.stringify(
                        respaldo,
                        null,
                        2
                    )
                ],

                {
                    type: "application/json"
                }

            );

            const url =
                URL.createObjectURL(archivo);

            const enlace =
                document.createElement("a");

            const fechaArchivo =
                fecha.replace(/[:.]/g, "-");

            enlace.href = url;

            enlace.download =
                `DiloScan_Respaldo_${fechaArchivo}.json`;

            document.body.appendChild(enlace);

            enlace.click();

            enlace.remove();

            setTimeout(() => {

                URL.revokeObjectURL(url);

            }, 10000);

            localStorage.setItem(
                CLAVE_RESPALDO,
                fecha
            );

            actualizarDatos();

            mostrarMensaje(
                "Respaldo generado. Verifica que el " +
                "archivo se haya guardado correctamente.",
                "exito"
            );

        } catch (error) {

            mostrarMensaje(
                "No se pudo generar el respaldo.",
                "error"
            );

            console.error(error);

        }

    }

    /* ======================================
       CERRAR SESIÓN
    ====================================== */

    function cerrarSesion(evento) {

        evento.preventDefault();

        localStorage.removeItem(CLAVE_SESION);

        window.location.replace("login.html");

    }

    /* ======================================
       EVENTOS
    ====================================== */

    function configurarEventos() {

        elementos.guardar.addEventListener(
            "click",
            guardarConfiguracion
        );

        elementos.conectarBascula.addEventListener(
            "click",
            conectarBascula
        );

        elementos.desconectarBascula.addEventListener(
            "click",
            desconectarBascula
        );

        elementos.volumen.addEventListener(
            "input",
            actualizarVolumen
        );

        elementos.probarConfirmacion.addEventListener(
            "click",
            () => reproducirSonido("confirmacion")
        );

        elementos.probarError.addEventListener(
            "click",
            () => reproducirSonido("error")
        );

        elementos.abrirTV.addEventListener(
            "click",
            abrirPantallaTV
        );

        elementos.exportarRespaldo.addEventListener(
            "click",
            exportarRespaldo
        );

        elementos.restaurarRespaldo.disabled = true;

        elementos.cerrarSesion.addEventListener(
            "click",
            cerrarSesion
        );

        window.addEventListener(
            "beforeunload",
            () => {

                suscripciones.forEach(cancelar => {

                    if (typeof cancelar === "function") {

                        cancelar();

                    }

                });

               

            }
        );

    }

    /* ======================================
       INICIALIZACIÓN
    ====================================== */

    function iniciar() {

        if (!verificarAcceso()) return;

        cargarConfiguracion();

        configurarEventos();

        configurarEventosBascula();

        actualizarEstadoBascula("desconocido");

    }

    iniciar();

})();
