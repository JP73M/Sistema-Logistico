
/* ==========================================
   DILOSCAN - CONTROL GENERAL DE PERMISOS
   Versión 1.3.5
========================================== */

(() => {

    "use strict";

    const CLAVE_SESION = "usuarioActivo";
    const CLAVE_USUARIOS = "usuarios";

    const MODULOS_ADMIN = [

        "usuarios.html",
        "configuracion.html"

    ];

    /* ======================================
       OBTENER SESIÓN
    ====================================== */

    function obtenerSesion() {

        try {

            const sesion = JSON.parse(
                localStorage.getItem(CLAVE_SESION)
            );

            const usuarios = JSON.parse(
                localStorage.getItem(CLAVE_USUARIOS)
            ) || [];

            if (!sesion || !Array.isArray(usuarios)) {

                return null;

            }

            const cuenta = usuarios.find(
                usuario =>
                    usuario.usuario === sesion.usuario
            );

            if (!cuenta || cuenta.estado !== "activo") {

                return null;

            }

            return {

                nombre: cuenta.nombre,

                usuario: cuenta.usuario,

                rol: cuenta.usuario === "juan"
                    ? "admin"
                    : "operador",

                estado: cuenta.estado

            };

        } catch (error) {

            console.error(
                "Error validando sesión:",
                error
            );

            return null;

        }

    }

    /* ======================================
       IDENTIFICAR MÓDULO ACTUAL
    ====================================== */

    function obtenerModuloActual() {

        return window.location.pathname
            .split("/")
            .pop()
            .toLowerCase();

    }

    /* ======================================
       VERIFICAR ADMINISTRADOR
    ====================================== */

    function esAdministrador() {

        const sesion = obtenerSesion();

        return sesion !== null &&
            sesion.usuario === "juan";

    }

    /* ======================================
       CERRAR SESIÓN
    ====================================== */

    function cerrarSesion() {

        localStorage.removeItem(CLAVE_SESION);

        window.location.replace("login.html");

    }

    /* ======================================
       VALIDAR ACCESO
    ====================================== */

    function validarAcceso() {

        const sesion = obtenerSesion();

        if (!sesion) {

            cerrarSesion();

            return false;

        }

        const modulo = obtenerModuloActual();

        if (
            MODULOS_ADMIN.includes(modulo) &&
            !esAdministrador()
        ) {

            window.location.replace(
                "dashboard.html"
            );

            return false;

        }

        return true;

    }

    /* ======================================
       PERMISOS DEL MENÚ LATERAL
    ====================================== */

    function aplicarPermisosMenu() {

        if (!esAdministrador()) {

            document.querySelectorAll(
                ".sidebar nav a"
            ).forEach(enlace => {

                const destino = enlace
                    .getAttribute("href");

                if (!destino) return;

                const modulo = destino
                    .split("/")
                    .pop()
                    .toLowerCase();

                if (MODULOS_ADMIN.includes(modulo)) {

                    enlace.style.display = "none";

                }

            });

        }

    }

    /* ======================================
       MOSTRAR USUARIO ACTIVO
    ====================================== */

    function mostrarUsuarioActivo() {

        const sesion = obtenerSesion();

        if (!sesion) return;

        const nombreUsuario = document.querySelector(
            "#nombreUsuarioActivo"
        );

        const nombrePerfil = document.querySelector(
            "#nombreUsuarioPerfil"
        );

        const avatar = document.querySelector(
            "#avatarUsuario"
        );

        const nombre = String(
            sesion.nombre || sesion.usuario
        ).trim();

        if (nombreUsuario) {

            nombreUsuario.textContent = nombre;

        }

        if (nombrePerfil) {

            nombrePerfil.textContent = nombre;

        }

        if (avatar) {

            const partes = nombre.split(/\s+/);

            const iniciales = partes.length >= 2
                ? partes[0][0] + partes[1][0]
                : nombre.substring(0, 2);

            avatar.textContent =
                iniciales.toUpperCase();

        }

    }

    /* ======================================
       CONFIGURAR CIERRE DE SESIÓN
    ====================================== */

    function configurarCerrarSesion() {

        const botones = document.querySelectorAll(

            "#btnCerrarSesion, .sidebar .logout a"

        );

        botones.forEach(boton => {

            boton.addEventListener("click", evento => {

                evento.preventDefault();

                evento.stopImmediatePropagation();

                cerrarSesion();

            }, true);

        });

    }

    /* ======================================
       INICIALIZAR PERMISOS
    ====================================== */

    function iniciar() {

        if (!validarAcceso()) return;

        aplicarPermisosMenu();

        mostrarUsuarioActivo();

        configurarCerrarSesion();

    }

    /* ======================================
       FUNCIONES COMPARTIDAS
    ====================================== */

    window.DiloPermisos = {

        obtenerSesion,
        esAdministrador,
        validarAcceso,
        cerrarSesion,
        aplicarPermisosMenu

    };

    /* ======================================
       VERIFICACIÓN INMEDIATA
    ====================================== */

    if (!validarAcceso()) return;

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciar
        );

    } else {

        iniciar();

    }

    window.addEventListener("pageshow", () => {

        if (validarAcceso()) {

            aplicarPermisosMenu();

        }

    });

    window.addEventListener("storage", evento => {

        if (
            evento.key === CLAVE_SESION ||
            evento.key === CLAVE_USUARIOS ||
            evento.key === null
        ) {

            if (validarAcceso()) {

                aplicarPermisosMenu();

            }

        }

    });

})();
