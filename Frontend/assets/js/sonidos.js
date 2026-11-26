
/* ==========================================
   DILOSCAN - CONTROL DE SONIDOS
   Versión 1.3.5
========================================== */

(() => {

    "use strict";

    const CLAVE_CONFIG = "configuracionDiloScan";

    let contextoAudio = null;

    /* ======================================
       OBTENER PREFERENCIAS
    ====================================== */

    function obtenerPreferencias() {

        const defaults = {

            confirmacion: true,
            error: true,
            volumen: 100

        };

        try {

            const config = JSON.parse(
                localStorage.getItem(CLAVE_CONFIG)
            );

            return {

                ...defaults,
                ...config?.sonidos

            };

        } catch (error) {

            return defaults;

        }

    }

    /* ======================================
       REPRODUCIR SONIDO
    ====================================== */

    async function reproducir(tipo, opciones = {}) {

        const preferencias = obtenerPreferencias();

        const esPrueba = opciones.prueba === true;

        if (!esPrueba) {

            if (
                tipo === "confirmacion" &&
                !preferencias.confirmacion
            ) return;

            if (
                tipo === "error" &&
                !preferencias.error
            ) return;

        }

        const valorVolumen = Number(
            opciones.volumen ?? preferencias.volumen
        );

        const volumen = Number.isFinite(valorVolumen)
            ? Math.max(0, Math.min(100, valorVolumen)) / 100
            : 1;

        if (volumen === 0) return;

        try {

            const AudioContext =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContext) return;

            if (!contextoAudio) {

                contextoAudio = new AudioContext();

            }

            if (contextoAudio.state !== "running") {

                await contextoAudio.resume();

            }

            const oscilador =
                contextoAudio.createOscillator();

            const ganancia =
                contextoAudio.createGain();

            const ahora =
                contextoAudio.currentTime;

            oscilador.connect(ganancia);

            ganancia.connect(
                contextoAudio.destination
            );

            ganancia.gain.setValueAtTime(
                volumen * 0.15,
                ahora
            );

            ganancia.gain.exponentialRampToValueAtTime(
                0.001,
                ahora + 0.4
            );

            /* ==============================
               SONIDO DE CONFIRMACIÓN
            ============================== */

            if (tipo === "confirmacion") {

                oscilador.type = "sine";

                oscilador.frequency.setValueAtTime(
                    750,
                    ahora
                );

                oscilador.frequency.setValueAtTime(
                    1050,
                    ahora + 0.15
                );

            }

            /* ==============================
               SONIDO DE ERROR
            ============================== */

            else {

                oscilador.type = "triangle";

                oscilador.frequency.setValueAtTime(
                    420,
                    ahora
                );

                oscilador.frequency.setValueAtTime(
                    220,
                    ahora + 0.15
                );

            }

            oscilador.start(ahora);

            oscilador.stop(ahora + 0.4);

            oscilador.onended = () => {

                oscilador.disconnect();

                ganancia.disconnect();

            };

        } catch (error) {

            console.error(
                "DiloScan - Error de audio:",
                error
            );

        }

    }

    /* ======================================
       FUNCIONES PÚBLICAS
    ====================================== */

    window.DiloSonidos = {

        confirmacion() {

            return reproducir("confirmacion");

        },

        error() {

            return reproducir("error");

        },

        probarConfirmacion(volumen) {

            return reproducir("confirmacion", {

                prueba: true,
                volumen

            });

        },

        probarError(volumen) {

            return reproducir("error", {

                prueba: true,
                volumen

            });

        },

        obtenerPreferencias

    };

    console.log(
        "DiloScan - Módulo de sonidos cargado"
    );

})();
