
/* ==========================================
   DILOSCAN - INICIO DE SESIÓN
   Versión 1.3.5
========================================== */

const CLAVE_USUARIOS = "usuarios";
const CLAVE_SESION = "usuarioActivo";

/* ==========================================
   OBTENER USUARIOS
========================================== */

function obtenerUsuariosLogin() {

    const datos = localStorage.getItem(CLAVE_USUARIOS);

    if (datos === null) return [];

    const usuarios = JSON.parse(datos);

    if (!Array.isArray(usuarios)) {

        throw new Error("Almacenamiento de usuarios inválido.");

    }

    return usuarios;

}

/* ==========================================
   CONFIGURACIÓN INICIAL
========================================== */

function inicializarUsuariosLogin() {

    const inputUsuario = document.querySelector(
        'input[type="text"]'
    );

    const inputPassword = document.querySelector(
        'input[type="password"]'
    );

    const loginError = document.querySelector(
        "#loginError"
    );

    try {

        const usuarios = obtenerUsuariosLogin();

        if (usuarios.length > 0) return;

        inputUsuario.value = "juan";
        inputUsuario.readOnly = true;

        inputPassword.placeholder =
            "Crear contraseña inicial";

        loginError.textContent =
            "Primera instalación. Crea tu contraseña de administrador.";

        inputPassword.focus();

    } catch (error) {

        loginError.textContent =
            "No se pudieron leer los usuarios. Verifica el almacenamiento.";

        console.error(error);

    }

}

/* ==========================================
   CREAR USUARIO INICIAL
========================================== */

function crearUsuarioInicial(password) {

    const usuarios = obtenerUsuariosLogin();

    if (usuarios.length !== 0) {

        throw new Error("Ya existen usuarios registrados.");

    }

    const cuenta = {

        id: Date.now(),

        nombre: "Juan Melo",

        usuario: "juan",

        password: password,

        rol: "admin",

        estado: "activo",

        fechaCreacion: new Date().toISOString()

    };

    localStorage.setItem(
        CLAVE_USUARIOS,
        JSON.stringify([cuenta])
    );

    return cuenta;

}

/* ==========================================
   INICIAR SESIÓN
========================================== */

function iniciarSesion(cuenta) {

    const sesion = {

        nombre: cuenta.nombre,

        usuario: cuenta.usuario,

        rol: cuenta.usuario === "juan"
            ? "admin"
            : "operador",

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

        return;

    }

    try {

        const usuarios = obtenerUsuariosLogin();

        /* ==================================
           PRIMERA INSTALACIÓN
        ================================== */

        if (usuarios.length === 0) {

            if (usuario !== "juan") {

                loginError.textContent =
                    "El usuario inicial debe ser juan.";

                return;

            }

            if (password.trim().length < 8) {

                loginError.textContent =
                    "La contraseña debe tener mínimo 8 caracteres.";

                return;

            }

            const confirmar = window.confirm(

                "Se creará la cuenta inicial de Juan Melo " +
                "como administrador de DiloScan.\n\n" +
                "¿Deseas continuar?"

            );

            if (!confirmar) return;

            const cuenta = crearUsuarioInicial(password);

            iniciarSesion(cuenta);

            return;

        }

        /* ==================================
           INICIO DE SESIÓN NORMAL
        ================================== */

        const cuenta = usuarios.find(

            item =>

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

        if (cuenta.estado !== "activo") {

            loginError.textContent =
                "Esta cuenta se encuentra inactiva. " +
                "Contacte al administrador.";

            inputPassword.value = "";

            return;

        }

        iniciarSesion(cuenta);

    } catch (error) {

        loginError.textContent =
            "Error al acceder a los usuarios. " +
            "Contacte al administrador.";

        console.error(error);

    }

}

/* ==========================================
   INICIALIZACIÓN
========================================== */

inicializarUsuariosLogin();

/* ==========================================
   PERMITIR TECLA ENTER
========================================== */

document.addEventListener(

    "keydown",

    evento => {

        if (evento.key === "Enter") {

            evento.preventDefault();

            login();

        }

    }

);
