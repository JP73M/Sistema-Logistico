
/* ==========================================
   DILOSCAN - GESTIÓN LOCAL DE USUARIOS
========================================== */

(() => {
    "use strict";

    const CLAVE_USUARIOS = "usuarios";
    const CLAVE_SESION = "usuarioActivo";

    const $ = (selector) => document.querySelector(selector);

    const elementos = {
        lista: $("#listaUsuarios"),
        contador: $("#contadorUsuarios"),
        total: $("#totalUsuarios"),
        activos: $("#usuariosActivos"),
        administradores: $("#totalAdministradores"),
        operadores: $("#totalOperadores"),

        buscar: $("#buscarUsuario"),
        filtroRol: $("#filtroRolUsuario"),
        filtroEstado: $("#filtroEstadoUsuario"),

        nuevo: $("#btnNuevoUsuario"),
        modal: $("#modalUsuario"),
        cerrar: $("#btnCerrarModalUsuario"),
        cancelar: $("#btnCancelarUsuario"),
        formulario: $("#formUsuario"),
        guardar: $("#btnGuardarUsuario"),

        id: $("#idUsuarioEditar"),
        nombre: $("#nombreUsuario"),
        usuario: $("#usuarioUsuario"),
        rol: $("#rolUsuario"),
        estado: $("#estadoUsuario"),
        password: $("#passwordUsuario"),

        titulo: $("#tituloModalUsuario"),
        descripcion: $("#descripcionModalUsuario"),
        ayudaPassword: $("#ayudaPasswordUsuario"),
        error: $("#errorUsuario"),

        cerrarSesion: $("#btnCerrarSesion")
    };

    /* ======================================
       ALMACENAMIENTO LOCAL
    ====================================== */

    function obtenerUsuarios() {
        try {
            const datos = JSON.parse(
                localStorage.getItem(CLAVE_USUARIOS)
            );

            return Array.isArray(datos) ? datos : [];
        } catch {
            return [];
        }
    }

    function guardarUsuarios(usuarios) {
        localStorage.setItem(
            CLAVE_USUARIOS,
            JSON.stringify(usuarios)
        );
    }

    function obtenerSesion() {
        try {
            return JSON.parse(
                localStorage.getItem(CLAVE_SESION)
            );
        } catch {
            return null;
        }
    }

    /* ======================================
       PERMISOS
    ====================================== */

    function esJuan() {
        const sesion = obtenerSesion();

        if (!sesion || sesion.usuario !== "juan") {
            return false;
        }

        const cuenta = obtenerUsuarios().find(
            u => u.usuario === "juan"
        );

        return Boolean(
            cuenta &&
            cuenta.estado !== "inactivo"
        );
    }

    function verificarAcceso() {
        if (!esJuan()) {
            window.location.replace(
                "dashboard.html"
            );

            return false;
        }

        return true;
    }

    /* ======================================
       PREPARAR CUENTAS
    ====================================== */

    function prepararUsuarios() {
        const usuarios = obtenerUsuarios();

        /*
         * Conservamos todos los registros
         * existentes y sus contraseñas.
         */

        usuarios.forEach(usuario => {
            if (usuario.usuario === "juan") {
                usuario.nombre =
                    usuario.nombre || "Juan Melo";

                usuario.rol = "admin";
                usuario.estado = "activo";
            } else {
                usuario.rol = "operador";

                if (!usuario.estado) {
                    usuario.estado = "activo";
                }
            }
        });

        const previstos = [
            {
                nombre: "Haider",
                usuario: "haider"
            },
            {
                nombre: "Jhon",
                usuario: "jhon"
            }
        ];

        previstos.forEach(cuenta => {
            const existe = usuarios.some(
                u => u.usuario === cuenta.usuario
            );

            if (!existe) {
                usuarios.push({
                    ...cuenta,
                    rol: "operador",
                    estado: "inactivo",
                    password: ""
                });
            }
        });

        guardarUsuarios(usuarios);
    }

    /* ======================================
       UTILIDADES
    ====================================== */

    function crearElemento(
        etiqueta,
        texto,
        clase = ""
    ) {
        const elemento =
            document.createElement(etiqueta);

        elemento.textContent = texto;

        if (clase) {
            elemento.className = clase;
        }

        return elemento;
    }

    function mostrarError(mensaje) {
        elementos.error.textContent = mensaje;
    }

    function contarAdministradoresActivos(usuarios) {
        return usuarios.filter(
            u =>
                u.rol === "admin" &&
                u.estado === "activo"
        ).length;
    }

    /* ======================================
       INDICADORES
    ====================================== */

    function actualizarIndicadores(usuarios) {
        elementos.total.textContent =
            usuarios.length;

        elementos.activos.textContent =
            usuarios.filter(
                u => u.estado === "activo"
            ).length;

        elementos.administradores.textContent =
            usuarios.filter(
                u => u.rol === "admin"
            ).length;

        elementos.operadores.textContent =
            usuarios.filter(
                u => u.rol === "operador"
            ).length;
    }

    /* ======================================
       MOSTRAR USUARIOS
    ====================================== */

    function mostrarUsuarios() {
        const usuarios = obtenerUsuarios();

        const busqueda =
            elementos.buscar.value
                .trim()
                .toLowerCase();

        const rol =
            elementos.filtroRol.value;

        const estado =
            elementos.filtroEstado.value;

        const filtrados = usuarios.filter(u => {
            const coincideBusqueda =
                u.nombre.toLowerCase().includes(busqueda) ||
                u.usuario.toLowerCase().includes(busqueda);

            const coincideRol =
                !rol || u.rol === rol;

            const coincideEstado =
                !estado || u.estado === estado;

            return (
                coincideBusqueda &&
                coincideRol &&
                coincideEstado
            );
        });

        elementos.lista.replaceChildren();

        actualizarIndicadores(usuarios);

        elementos.contador.textContent =
            `${filtrados.length} de ${usuarios.length} usuarios`;

        if (filtrados.length === 0) {
            const fila = document.createElement("tr");

            const celda = crearElemento(
                "td",
                "No se encontraron usuarios."
            );

            celda.colSpan = 5;
            fila.appendChild(celda);

            elementos.lista.appendChild(fila);
            return;
        }

        filtrados.forEach(usuario => {
            const fila = document.createElement("tr");

            const nombre = crearElemento(
                "td",
                usuario.nombre
            );

            const usuarioCelda = crearElemento(
                "td",
                usuario.usuario
            );

            const rolCelda = document.createElement("td");

            rolCelda.appendChild(
                crearElemento(
                    "span",
                    usuario.rol === "admin"
                        ? "Administrador"
                        : "Operador",
                    `usuario-rol ${usuario.rol}`
                )
            );

            const estadoCelda =
                document.createElement("td");

            estadoCelda.appendChild(
                crearElemento(
                    "span",
                    usuario.estado === "activo"
                        ? "Activo"
                        : "Inactivo",
                    `usuario-estado ${usuario.estado}`
                )
            );

            const accionesCelda =
                document.createElement("td");

            const acciones =
                document.createElement("div");

            acciones.className = "usuario-acciones";

            const editar = crearElemento(
                "button",
                "✎",
                "btn-editar-usuario"
            );

            editar.type = "button";
            editar.title = "Editar usuario";
            editar.dataset.accion = "editar";
            editar.dataset.usuario = usuario.usuario;

            const estadoBtn = crearElemento(
                "button",
                usuario.estado === "activo" ? "⊘" : "✓",
                usuario.estado === "activo"
                    ? "btn-estado-usuario"
                    : "btn-estado-usuario activar"
            );

            estadoBtn.type = "button";
            estadoBtn.title =
                usuario.estado === "activo"
                    ? "Desactivar usuario"
                    : "Activar usuario";

            estadoBtn.dataset.accion = "estado";
            estadoBtn.dataset.usuario = usuario.usuario;

            if (usuario.usuario === "juan") {
                estadoBtn.disabled = true;
            }

            const passwordBtn = crearElemento(
                "button",
                "🔑",
                "btn-password-usuario"
            );

            passwordBtn.type = "button";
            passwordBtn.title = "Cambiar contraseña";
            passwordBtn.dataset.accion = "password";
            passwordBtn.dataset.usuario = usuario.usuario;

            acciones.append(
                editar,
                estadoBtn,
                passwordBtn
            );

            accionesCelda.appendChild(acciones);

            fila.append(
                nombre,
                usuarioCelda,
                rolCelda,
                estadoCelda,
                accionesCelda
            );

            elementos.lista.appendChild(fila);
        });
    }

    /* ======================================
       MODAL
    ====================================== */

    function abrirModal(usuario = null) {
        elementos.formulario.reset();
        elementos.error.textContent = "";

        elementos.id.value = "";
        elementos.rol.value = "operador";
        elementos.estado.value = "activo";

        if (usuario) {
            elementos.id.value = usuario.usuario;
            elementos.nombre.value = usuario.nombre;
            elementos.usuario.value = usuario.usuario;
            elementos.rol.value = usuario.rol;
            elementos.estado.value = usuario.estado;

            elementos.usuario.disabled = true;
            elementos.password.required = false;

            elementos.titulo.textContent =
                "Editar usuario";

            elementos.descripcion.textContent =
                "Actualiza los datos de la cuenta.";

            elementos.ayudaPassword.textContent =
                "Deja la contraseña vacía para conservar la actual.";

            elementos.guardar.textContent =
                "Guardar cambios";
        } else {
            elementos.usuario.disabled = false;
            elementos.password.required = true;

            elementos.titulo.textContent =
                "Nuevo usuario";

            elementos.descripcion.textContent =
                "Registra una cuenta en DiloScan.";

            elementos.ayudaPassword.textContent =
                "Utiliza una contraseña de mínimo 8 caracteres.";

            elementos.guardar.textContent =
                "Crear usuario";
        }

        elementos.modal.classList.add("activo");
        elementos.modal.setAttribute(
            "aria-hidden",
            "false"
        );

        elementos.nombre.focus();
    }

    function cerrarModal() {
        elementos.modal.classList.remove("activo");

        elementos.modal.setAttribute(
            "aria-hidden",
            "true"
        );

        elementos.formulario.reset();
        elementos.usuario.disabled = false;
        elementos.error.textContent = "";
    }

    /* ======================================
       GUARDAR USUARIO
    ====================================== */

    function guardarFormulario(evento) {
        evento.preventDefault();

        if (!esJuan()) {
            return;
        }

        const idOriginal = elementos.id.value.trim();

        const nombre = elementos.nombre.value.trim();

        const usuario = elementos.usuario.value
            .trim()
            .toLowerCase();

        const password = elementos.password.value;

        const usuarios = obtenerUsuarios();

        if (!nombre || !usuario) {
            mostrarError(
                "Completa el nombre y el usuario."
            );
            return;
        }

        if (password && password.length < 8) {
            mostrarError(
                "La contraseña debe tener mínimo 8 caracteres."
            );
            return;
        }

        if (idOriginal) {
            const indice = usuarios.findIndex(
                u => u.usuario === idOriginal
            );

            if (indice === -1) {
                mostrarError("Usuario no encontrado.");
                return;
            }

            const cuenta = usuarios[indice];

            cuenta.nombre = nombre;

            if (cuenta.usuario === "juan") {
                cuenta.rol = "admin";
                cuenta.estado = "activo";
            } else {
                cuenta.rol = "operador";
                cuenta.estado = elementos.estado.value;
            }

            if (password) {
                cuenta.password = password;
            }

            if (
                cuenta.estado === "activo" &&
                !cuenta.password
            ) {
                mostrarError(
                    "Asigna una contraseña antes de activar la cuenta."
                );
                return;
            }
        } else {
            if (!password) {
                mostrarError(
                    "Debes establecer una contraseña."
                );
                return;
            }

            const existe = usuarios.some(
                u => u.usuario.toLowerCase() === usuario
            );

            if (existe) {
                mostrarError(
                    "Ese nombre de usuario ya existe."
                );
                return;
            }

            usuarios.push({
                nombre,
                usuario,
                password,
                rol: "operador",
                estado: elementos.estado.value
            });
        }

        guardarUsuarios(usuarios);

        cerrarModal();
        mostrarUsuarios();
    }

    /* ======================================
       CAMBIAR ESTADO
    ====================================== */

    function cambiarEstado(nombreUsuario) {
        if (!esJuan()) return;

        if (nombreUsuario === "juan") {
            alert(
                "No puedes desactivar la cuenta principal."
            );
            return;
        }

        const usuarios = obtenerUsuarios();

        const cuenta = usuarios.find(
            u => u.usuario === nombreUsuario
        );

        if (!cuenta) return;

        const nuevoEstado =
            cuenta.estado === "activo"
                ? "inactivo"
                : "activo";

        if (
            nuevoEstado === "activo" &&
            !cuenta.password
        ) {
            alert(
                "Primero debes asignar una contraseña."
            );
            return;
        }

        if (!confirm(
            `¿Cambiar el estado de ${cuenta.nombre} a ${nuevoEstado}?`
        )) {
            return;
        }

        cuenta.estado = nuevoEstado;

        guardarUsuarios(usuarios);
        mostrarUsuarios();
    }

    /* ======================================
       EVENTOS
    ====================================== */

    function configurarEventos() {
        elementos.nuevo.addEventListener(
            "click",
            () => abrirModal()
        );

        elementos.cerrar.addEventListener(
            "click",
            cerrarModal
        );

        elementos.cancelar.addEventListener(
            "click",
            cerrarModal
        );

        elementos.formulario.addEventListener(
            "submit",
            guardarFormulario
        );

        elementos.buscar.addEventListener(
            "input",
            mostrarUsuarios
        );

        elementos.filtroRol.addEventListener(
            "change",
            mostrarUsuarios
        );

        elementos.filtroEstado.addEventListener(
            "change",
            mostrarUsuarios
        );

        elementos.lista.addEventListener(
            "click",
            evento => {
                const boton = evento.target.closest(
                    "button[data-accion]"
                );

                if (!boton || boton.disabled) return;

                const nombreUsuario =
                    boton.dataset.usuario;

                const cuenta = obtenerUsuarios().find(
                    u => u.usuario === nombreUsuario
                );

                if (!cuenta) return;

                if (
                    boton.dataset.accion === "editar" ||
                    boton.dataset.accion === "password"
                ) {
                    abrirModal(cuenta);

                    if (
                        boton.dataset.accion === "password"
                    ) {
                        elementos.password.focus();
                    }
                }

                if (boton.dataset.accion === "estado") {
                    cambiarEstado(nombreUsuario);
                }
            }
        );

        elementos.modal.addEventListener(
            "click",
            evento => {
                if (evento.target === elementos.modal) {
                    cerrarModal();
                }
            }
        );

        document.addEventListener(
            "keydown",
            evento => {
                if (
                    evento.key === "Escape" &&
                    elementos.modal.classList.contains("activo")
                ) {
                    cerrarModal();
                }
            }
        );

        elementos.cerrarSesion.addEventListener(
            "click",
            evento => {
                evento.preventDefault();

                localStorage.removeItem(CLAVE_SESION);

                window.location.href = "login.html";
            }
        );
    }

    /* ======================================
       INICIAR
    ====================================== */

    function iniciar() {
        prepararUsuarios();

        if (!verificarAcceso()) {
            return;
        }

        configurarEventos();
        mostrarUsuarios();
    }

    iniciar();

})();
