
/* ==========================================
   DILOSCAN - INICIO DE SESIÓN
   Almacenamiento local provisional
========================================== */

const CLAVE_USUARIOS = "usuarios";
const CLAVE_SESION = "usuarioActivo";

/* ==========================================
   OBTENER USUARIOS
========================================== */

function obtenerUsuariosLogin() {
    try {
        const datos = JSON.parse(
            localStorage.getItem(CLAVE_USUARIOS)
        );

        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        console.error(
            "Error al leer usuarios:",
            error
        );

        return [];
    }
}

/* ==========================================
   USUARIO INICIAL EXISTENTE
========================================== */

function inicializarUsuariosLogin() {
    const usuarios = obtenerUsuariosLogin();

    if (usuarios.length > 0) {
        return;
    }

    /*
     * Compatibilidad con instalaciones
     * anteriores de DiloScan.
     *
     * No se crea automáticamente una
     * contraseña predeterminada.
     */

    localStorage.setItem(
        CLAVE_USUARIOS,
        JSON.stringify([])
    );
}

/* ==========================================
   VALIDAR INICIO DE SESIÓN
========================================== */

function login() {
    const inputUsuario = document.querySelector(
        'input[type="text"]'
    );

    const inputPassword = document.querySelector(
        'input[type="password"]'
    );

    const loginError = document.querySelector(
        "#loginError"
    );

    const usuario = inputUsuario.value
        .trim()
        .toLowerCase();

    const password = inputPassword.value;

    loginError.textContent = "";

    if (!usuario || !password) {
        loginError.textContent =
            "Ingrese usuario y contraseña.";

        inputUsuario.focus();
        return;
    }

    const usuarios = obtenerUsuariosLogin();

    const cuenta = usuarios.find(
        (item) =>
            String(item.usuario)
                .toLowerCase() === usuario &&
            item.password === password
    );

    if (!cuenta) {
        loginError.textContent =
            "Usuario o contraseña incorrectos.";

        inputPassword.value = "";
        inputPassword.focus();
        return;
    }

    if (cuenta.estado === "inactivo") {
        loginError.textContent =
            "Esta cuenta se encuentra inactiva. " +
            "Contacte al administrador.";

        inputPassword.value = "";
        return;
    }

    const rol = cuenta.rol === "admin"
        ? "admin"
        : "operador";

    const sesion = {
        nombre: cuenta.nombre,
        usuario: cuenta.usuario,
        rol: rol,
        estado: "activo",
        ultimoAcceso: new Date().toISOString()
    };

    localStorage.setItem(
        CLAVE_SESION,
        JSON.stringify(sesion)
    );

    window.location.href =
        "../pages/dashboard.html";
}

/* ==========================================
   INICIAR
========================================== */

inicializarUsuariosLogin();

/* ==========================================
   PERMITIR TECLA ENTER
========================================== */

document.addEventListener(
    "keydown",
    (evento) => {
        if (evento.key === "Enter") {
            evento.preventDefault();
            login();
        }
    }
);




