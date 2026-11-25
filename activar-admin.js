
const { app, BrowserWindow } = require("electron");
const path = require("path");
const readline = require("readline");
const crypto = require("crypto");

// Perfil de datos actual de DiloScan
app.setPath(
    "userData",
    "C:\\Users\\USER\\AppData\\Roaming\\DiloScan"
);

function preguntar(pregunta) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question(pregunta, (respuesta) => {
            rl.close();
            resolve(respuesta);
        });
    });
}

async function iniciar() {
    const ventana = new BrowserWindow({
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    await ventana.loadFile(
        path.join(
            __dirname,
            "Frontend",
            "pages",
            "login.html"
        )
    );

    const estado = await ventana.webContents.executeJavaScript(`
        (() => {
            const usuarios = JSON.parse(
                localStorage.getItem("usuarios") || "[]"
            );

            const admin = usuarios.find(
                u => u.usuario === "admin"
            );

            return {
                existe: Boolean(admin),
                estado: admin?.estado || null,
                total: usuarios.length
            };
        })()
    `);

    console.log("\n=== ACTIVACIÓN ADMIN DILOSCAN ===");
    console.log("Usuarios existentes:", estado.total);

    if (!estado.existe) {
        console.log(
            "No existe la cuenta admin. No se modificó nada."
        );

        ventana.close();
        app.quit();
        return;
    }

    const password = await preguntar(
        "Nueva contraseña Admin (mínimo 8 caracteres): "
    );

    if (password.length < 8) {
        console.log(
            "La contraseña debe tener al menos 8 caracteres."
        );

        ventana.close();
        app.quit();
        return;
    }

    const confirmar = await preguntar(
        "Repite la contraseña: "
    );

    if (password !== confirmar) {
        console.log(
            "Las contraseñas no coinciden. No se modificó nada."
        );

        ventana.close();
        app.quit();
        return;
    }

    const resultado = await ventana.webContents.executeJavaScript(
        `(() => {
            const usuarios = JSON.parse(
                localStorage.getItem("usuarios") || "[]"
            );

            const indice = usuarios.findIndex(
                u => u.usuario === "admin"
            );

            if (indice === -1) {
                return { ok: false };
            }

            usuarios[indice].password = ${JSON.stringify(password)};
            usuarios[indice].rol = "admin";
            usuarios[indice].estado = "activo";

            localStorage.setItem(
                "usuarios",
                JSON.stringify(usuarios)
            );

            return {
                ok: true,
                total: usuarios.length
            };
        })()`
    );

    if (resultado.ok) {
        console.log("\nADMIN ACTIVADO CORRECTAMENTE");
        console.log(
            "Usuarios conservados:",
            resultado.total
        );
    } else {
        console.log(
            "No se pudo activar Admin."
        );
    }

    ventana.close();
    app.quit();
}

app.whenReady()
    .then(iniciar)
    .catch((error) => {
        console.error(error);
        app.quit();
    });
