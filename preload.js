
const { contextBridge, ipcRenderer } = require("electron");

/* ==========================================
   DILOSCAN - CONTROL DE BÁSCULA
========================================== */

contextBridge.exposeInMainWorld("diloBascula", {

    conectar: () => {
        return ipcRenderer.invoke("bascula:conectar");
    },

    desconectar: () => {
        return ipcRenderer.invoke("bascula:desconectar");
    },

    simular: (dato) => {
        return ipcRenderer.invoke("bascula:simular", dato);
    },

    abrirTV: () => {
        return ipcRenderer.invoke("tv:abrir");
    },

    onDato: (callback) => {

        const listener = (_event, dato) => {
            callback(dato);
        };

        ipcRenderer.on("bascula:dato", listener);

        return () => {
            ipcRenderer.removeListener("bascula:dato", listener);
        };
    },

    onEstado: (callback) => {

        const listener = (_event, estado) => {
            callback(estado);
        };

        ipcRenderer.on("bascula:estado", listener);

        return () => {
            ipcRenderer.removeListener("bascula:estado", listener);
        };
    }

});

/* ==========================================
   DILOSCAN - COMUNICACIÓN CON PANTALLA TV
========================================== */

contextBridge.exposeInMainWorld("diloTV", {

    enviar: (datos) => {

        ipcRenderer.send("tv:enviar", datos);

    },

    recibir: (callback) => {

        if (typeof callback !== "function") return;

        const listener = (_event, datos) => {

            callback(datos);

        };

        ipcRenderer.on("tv:actualizar", listener);

        return () => {

            ipcRenderer.removeListener(
                "tv:actualizar",
                listener
            );

        };

    }

});
