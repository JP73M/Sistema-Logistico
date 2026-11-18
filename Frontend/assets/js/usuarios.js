
/* ==========================================
   DILOSCAN - GESTIÓN DE USUARIOS
========================================== */

(() => {
    "use strict";

    const CLAVE_USUARIOS = "usuarios";
    const CLAVE_SESION = "usuarioActivo";

    const $ = (selector) =>
        document.querySelector(selector);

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
       ALMACENAMIENTO
    ====================================== */

    function obtenerUsuarios() {
        try {
            const datos = JSON.parse(
                localStorage.getItem(CLAVE_USUARIOS)
            );

            return Array.isArray(datos) ? datos : [];
        } catch (error) {
            console.error(
                "Error leyendo usuarios:",
                error
            );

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

    function esAdministrador() {
        const sesion = obtenerSesion();

        if (!sesion) return false;

        const cuenta = obtenerUsuarios().find(
            (usuario) =>
                usuario.usuario === sesion.usuario
        );

        return Boolean(
            cuenta &&
            cuenta.rol === "admin" &&
            cuenta.estado === "activo"
        );
    }

    /* ======================================
       NORMALIZACIÓN DE DATOS EXISTENTES
    ====================================== */

    function normalizarUsuario(usuario) {
        return {
            ...usuario,

            nombre: String(
                usuario.nombre || ""
            ).trim(),

            usuario: String(
                usuario.usuario || ""
            ).trim(),

            rol:
                usuario.rol === "admin"
                    ? "admin"
                    : "operador",

            estado:
                usuario.estado === "inactivo"
                    ? "inactivo"
                    : "activo"
        };
    }

    function prepararUsuarios() {
        const existentes = obtenerUsuarios();

        const usuarios = existentes.map(
            normalizarUsuario
        );

        /*
         * Se conserva la cuenta original.
         * La cuenta "juan" no se convierte
         * automáticamente en administrador.
         */

        const cuentasPrevistas = [
            {
                nombre: "Administrador",
                usuario: "admin",
                rol: "admin"
            },
            {
                nombre: "Juan Melo",
                usuario: "juan",
                rol: "operador"
            },
            {
                nombre: "Haider",
                usuario: "haider",
                rol: "operador"
            },
            {
                nombre: "Jhon",
                usuario: "jhon",
                rol: "operador"
            }
        ];

        cuentasPrevistas.forEach((cuenta) => {
            const existe = usuarios.some(
                (usuario) =>
                    usuario.usuario.toLowerCase() ===
                    cuenta.usuario.toLowerCase()
            );

            if (!existe) {
                usuarios.push({
                    ...cuenta,
                    estado: "inactivo",
                    password: ""
                });
            }
        });

        guardarUsuarios(usuarios);
    }

    /* ======================================
       SEGURIDAD DE LA PANTALLA
    ====================================== */

    function verificarAcceso() {
        if (!esAdministrador()) {
            window.location.replace(
                "dashboard.html"
            );

            return false;
        }

        return true;
    }

    /* ======================================
       UTILIDADES
    ====================================== */

    function crearElemento(
        etiqueta,
        texto,
        clase = ""
    ) {
        const elemento = document.createElement(
            etiqueta
        );

        elemento.textContent = texto;

        if (clase) {
            elemento.className = clase;
        }

        return elemento;
    }

    function mostrarError(mensaje) {
        elementos.error.textContent = mensaje;
    }

    function limpiarError() {
        elementos.error.textContent = "";
    }

    function nombreRol(rol) {
        return rol === "admin"
            ? "Administrador"
            : "Operador";
    }

    function obtenerCuentaActual() {
        const sesion = obtenerSesion();

        return sesion
            ? sesion.usuario
            : null;
    }

    function contarAdministradoresActivos(
        usuarios
    ) {
        return usuarios.filter(
            (usuario) =>
                usuario.rol === "admin" &&
                usuario.estado === "activo"
        ).length;
    }

    /* ======================================
       INDICADORES
    ====================================== */

    function actualizarIndicadores(usuarios) {
        const activos = usuarios.filter(
            (usuario) =>
                usuario.estado === "activo"
        );

        const administradores = usuarios.filter(
            (usuario) =>
                usuario.rol === "admin"
        );

        const operadores = usuarios.filter(
            (usuario) =>
                usuario.rol === "operador"
        );

        elementos.total.textContent =
            usuarios.length;

        elementos.activos.textContent =
            activos.length;

        elementos.administradores.textContent =
            administradores.length;

        elementos.operadores.textContent =
            operadores.length;
    }

    /* ======================================
       TABLA DE USUARIOS
    ====================================== */

    function mostrarUsuarios() {
        const usuarios = obtenerUsuarios();

        const busqueda =
            elementos.buscar.value
                .trim()
                .toLowerCase();

        const rolSeleccionado =
            elementos.filtroRol.value;

        const estadoSeleccionado =
            elementos.filtroEstado.value;

        const filtrados = usuarios.filter(
            (usuario) => {
                const coincideTexto =
                    usuario.nombre
                        .toLowerCase()
                        .includes(busqueda) ||
                    usuario.usuario
                        .toLowerCase()
                        .includes(busqueda);

                const coincideRol =
                    !rolSeleccionado ||
                    usuario.rol === rolSeleccionado;

                const coincideEstado =
                    !estadoSeleccionado ||
                    usuario.estado === estadoSeleccionado;

                return (
                    coincideTexto &&
                    coincideRol &&
                    coincideEstado
                );
            }
        );

        elementos.lista.replaceChildren();

        actualizarIndicadores(usuarios);

        elementos.contador.textContent =
            `${filtrados.length} de ` +
            `${usuarios.length} usuarios`;

        if (filtrados.length === 0) {
            const fila = document.createElement(
                "tr"
            );

            fila.className = "usuarios-vacio";

            const celda = crearElemento(
                "td",
                "No se encontraron usuarios."
            );

            celda.colSpan = 5;

            fila.appendChild(celda);
            elementos.lista.appendChild(fila);

            return;
        }

        filtrados.forEach((usuario) => {
            const fila = document.createElement(
                "tr"
            );

            const celdaNombre = crearElemento(
                "td",
                usuario.nombre
            );

            const celdaUsuario = crearElemento(
                "td",
                usuario.usuario
            );

            const celdaRol = document.createElement(
                "td"
            );

            const etiquetaRol = crearElemento(
                "span",
                nombreRol(usuario.rol),
                `usuario-rol ${usuario.rol}`
            );

            celdaRol.appendChild(etiquetaRol);

            const celdaEstado =
                document.createElement("td");

            const etiquetaEstado = crearElemento(
                "span",
                usuario.estado === "activo"
                    ? "Activo"
                    : "Inactivo",
                `usuario-estado ${usuario.estado}`
            );

            celdaEstado.appendChild(
                etiquetaEstado
            );

            const celdaAcciones =
                document.createElement("td");

            const acciones = document.createElement(
                "div"
            );

            acciones.className =
                "usuario-acciones";

            const editar = crearElemento(
                "button",
                "✎",
                "btn-editar-usuario"
            );

            editar.type = "button";
            editar.title = "Editar usuario";
            editar.dataset.accion = "editar";
            editar.dataset.usuario = usuario.usuario;

            const estado = crearElemento(
                "button",
                usuario.estado === "activo"
                    ? "⊘"
                    : "✓",
                usuario.estado === "activo"
                    ? "btn-estado-usuario"
                    : "btn-estado-usuario activar"
            );

            estado.type = "button";

            estado.title =
                usuario.estado === "activo"
                    ? "Desactivar usuario"
                    : "Activar usuario";

            estado.dataset.accion = "estado";
            estado.dataset.usuario = usuario.usuario;

            const password = crearElemento(
                "button",
                "🔑",
                "btn-password-usuario"
            );

            password.type = "button";
            password.title = "Cambiar contraseña";
            password.dataset.accion = "password";
            password.dataset.usuario = usuario.usuario;

            acciones.append(
                editar,
                estado,
                password
            );

            celdaAcciones.appendChild(acciones);

            fila.append(
                celdaNombre,
                celdaUsuario,
                celdaRol,
                celdaEstado,
                celdaAcciones
            );

            elementos.lista.appendChild(fila);
        });
    }

    /* ======================================
       MODAL
    ====================================== */

    function abrirModal(usuario = null) {
        elementos.formulario.reset();
        limpiarError();

        elementos.id.value = "";

        elementos.rol.value = "operador";
        elementos.estado.value = "activo";

        if (usuario) {
            elementos.id.value = usuario.usuario;

            elementos.nombre.value =
                usuario.nombre;

            elementos.usuario.value =
                usuario.usuario;

            elementos.rol.value =
                usuario.rol;

            elementos.estado.value =
                usuario.estado;

            elementos.usuario.disabled = true;

            elementos.password.required = false;

            elementos.titulo.textContent =
                "Editar usuario";

            elementos.descripcion.textContent =
                "Actualiza los datos de la cuenta.";

            elementos.ayudaPassword.textContent =
                "Deja la contraseña vacía " +
                "para conservar la actual.";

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
                "Utiliza una contraseña de " +
                "al menos 8 caracteres.";

            elementos.guardar.textContent =
                "Crear usuario";
        }

        elementos.modal.classList.add(
            "activo"
        );

        elementos.modal.setAttribute(
            "aria-hidden",
            "false"
        );

        elementos.nombre.focus();
    }

    function cerrarModal() {
        elementos.modal.classList.remove(
            "activo"
        );

        elementos.modal.setAttribute(
            "aria-hidden",
            "true"
        );

        elementos.formulario.reset();
        elementos.usuario.disabled = false;

        limpiarError();
    }

    /* ======================================
       CREAR / EDITAR
    ====================================== */

    function guardarFormulario(evento) {
        evento.preventDefault();

        if (!esAdministrador()) {
            alert("Acceso no autorizado.");
            return;
        }

        const idOriginal =
            elementos.id.value.trim();

        const nombre =
            elementos.nombre.value.trim();

        const usuario =
            elementos.usuario.value
                .trim()
                .toLowerCase();

        const rol = elementos.rol.value;
        const estado = elementos.estado.value;

        const password =
            elementos.password.value;

        if (!nombre || !usuario) {
            mostrarError(
                "Completa el nombre y el usuario."
            );
            return;
        }

        if (!["admin", "operador"].includes(rol)) {
            mostrarError("Rol inválido.");
            return;
        }

        if (
            !["activo", "inactivo"].includes(estado)
        ) {
            mostrarError("Estado inválido.");
            return;
        }

        if (
            password &&
            password.length < 8
        ) {
            mostrarError(
                "La contraseña debe tener " +
                "al menos 8 caracteres."
            );
            return;
        }

        if (!idOriginal && !password) {
            mostrarError(
                "Debes establecer una contraseña."
            );
            return;
        }

        const usuarios = obtenerUsuarios();

        if (idOriginal) {
            const indice = usuarios.findIndex(
                (item) =>
                    item.usuario === idOriginal
            );

            if (indice === -1) {
                mostrarError(
                    "El usuario ya no existe."
                );
                return;
            }

            const anterior = usuarios[indice];

            const esUltimoAdmin =
                anterior.rol === "admin" &&
                anterior.estado === "activo" &&
                contarAdministradoresActivos(
                    usuarios
                ) === 1;

            if (
                esUltimoAdmin &&
                (
                    rol !== "admin" ||
                    estado !== "activo"
                )
            ) {
                mostrarError(
                    "No puedes desactivar o cambiar " +
                    "el rol del último administrador."
                );
                return;
            }

            usuarios[indice] = {
                ...anterior,
                nombre,
                rol,
                estado
            };

            if (password) {
                usuarios[indice].password =
                    password;
            }
        } else {
            const existe = usuarios.some(
                (item) =>
                    item.usuario.toLowerCase() ===
                    usuario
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
                rol,
                estado,
                password
            });
        }

        guardarUsuarios(usuarios);

        cerrarModal();
        mostrarUsuarios();
    }

    /* ======================================
       ACTIVAR / DESACTIVAR
    ====================================== */

    function cambiarEstado(nombreUsuario) {
        if (!esAdministrador()) return;

        const usuarios = obtenerUsuarios();

        const indice = usuarios.findIndex(
            (item) =>
                item.usuario === nombreUsuario
        );

        if (indice === -1) return;

        const cuenta = usuarios[indice];

        if (
            cuenta.usuario === obtenerCuentaActual()
        ) {
            alert(
                "No puedes desactivar " +
                "tu propia cuenta."
            );
            return;
        }

        if (
            cuenta.rol === "admin" &&
            cuenta.estado === "activo" &&
            contarAdministradoresActivos(
                usuarios
            ) === 1
        ) {
            alert(
                "No puedes desactivar " +
                "al último administrador."
            );
            return;
        }

        const nuevoEstado =
            cuenta.estado === "activo"
                ? "inactivo"
                : "activo";

        if (
            nuevoEstado === "activo" &&
            !cuenta.password
        ) {
            alert(
                "Primero debes asignar " +
                "una contraseña a esta cuenta."
            );
            return;
        }

        const confirmar = confirm(
            `¿Deseas cambiar el estado de ` +
            `"${cuenta.nombre}" a ${nuevoEstado}?`
        );

        if (!confirmar) return;

        usuarios[indice].estado =
            nuevoEstado;

        guardarUsuarios(usuarios);
        mostrarUsuarios();
    }

    /* ======================================
       CAMBIAR CONTRASEÑA
    ====================================== */

    function cambiarPassword(nombreUsuario) {
        if (!esAdministrador()) return;

        const usuarios = obtenerUsuarios();

        const cuenta = usuarios.find(
            (item) =>
                item.usuario === nombreUsuario
        );

        if (!cuenta) return;

        abrirModal(cuenta);

        elementos.password.focus();

        elementos.ayudaPassword.textContent =
            "Introduce la nueva contraseña. " +
            "Debe tener al menos 8 caracteres.";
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
            (evento) => {
                const boton = evento.target.closest(
                    "button[data-accion]"
                );

                if (!boton) return;

                const nombreUsuario =
                    boton.dataset.usuario;

                const accion =
                    boton.dataset.accion;

                if (accion === "editar") {
                    const cuenta =
                        obtenerUsuarios().find(
                            (item) =>
                                item.usuario ===
                                nombreUsuario
                        );

                    if (cuenta) {
                        abrirModal(cuenta);
                    }
                }

                if (accion === "estado") {
                    cambiarEstado(nombreUsuario);
                }

                if (accion === "password") {
                    cambiarPassword(nombreUsuario);
                }
            }
        );

        elementos.modal.addEventListener(
            "click",
            (evento) => {
                if (
                    evento.target === elementos.modal
                ) {
                    cerrarModal();
                }
            }
        );

        document.addEventListener(
            "keydown",
            (evento) => {
                if (
                    evento.key === "Escape" &&
                    elementos.modal.classList.contains(
                        "activo"
                    )
                ) {
                    cerrarModal();
                }
            }
        );

        elementos.cerrarSesion.addEventListener(
            "click",
            (evento) => {
                evento.preventDefault();

                localStorage.removeItem(
                    CLAVE_SESION
                );

                window.location.href =
                    "login.html";
            }
        );
    }

    /* ======================================
       INICIALIZACIÓN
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
