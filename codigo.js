
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
    getAuth,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyCF9J-W4XbZUyPUMGw_nidDKSVGZOUmQP4",
    authDomain: "generadorqr-3f796.firebaseapp.com",
    projectId: "generadorqr-3f796",
    storageBucket: "generadorqr-3f796.firebasestorage.app",
    messagingSenderId: "37770222805",
    appId: "1:37770222805:web:0aa75da1eaff7875d2965c"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ELEMENTOS
const btnGenerar = document.getElementById("btnGenerar");
const btnInformacion = document.getElementById("btnInformacion");

const seccionGenerar = document.getElementById("seccionGenerar");
const seccionInformacion = document.getElementById("seccionInformacion");

const descripcion = document.getElementById("descripcion");
const numeroInventario = document.getElementById("numeroInventario");
const marca = document.getElementById("marca");
const modelo = document.getElementById("modelo");
const ubicacion = document.getElementById("ubicacion");
const centroCostos = document.getElementById("centroCostos");
const comentarios = document.getElementById("comentarios");

const generar = document.getElementById("generar");
const descargar = document.getElementById("descargar");
const codigoQR = document.getElementById("codigoQR");
const estado = document.getElementById("estado");

const codigoAccesoQR = document.getElementById("codigoAccesoQR");

const usuario = document.getElementById("usuario");
const contrasena = document.getElementById("contrasena");
const btnLogin = document.getElementById("btnLogin");
const mensajeLogin = document.getElementById("mensajeLogin");

const login = document.getElementById("login");
const panelInformacion = document.getElementById("panelInformacion");
const listaInformacion = document.getElementById("listaInformacion");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");

let qrGenerado = false;

const DIRECCION_PAGINA =
    "https://brandongeovanni.github.io/nuevo/";

// GENERAR QR DE ACCESO
function generarQRAcceso() {
    codigoAccesoQR.innerHTML = "";

    new QRCode(codigoAccesoQR, {
        text: DIRECCION_PAGINA,
        width: 180,
        height: 180,
        correctLevel: QRCode.CorrectLevel.H
    });
}

// CONECTAR FIREBASE
async function conectarFirebase() {
    if (!auth.currentUser) {
        await signInAnonymously(auth);
    }
}

// CAMBIAR SECCIONES
btnGenerar.addEventListener("click", () => {
    seccionGenerar.hidden = false;
    seccionInformacion.hidden = true;
});

btnInformacion.addEventListener("click", () => {
    seccionGenerar.hidden = true;
    seccionInformacion.hidden = false;
});

// GENERAR QR DE INVENTARIO
function generarCodigoQR(contenido) {
    codigoQR.innerHTML = "";

    new QRCode(codigoQR, {
        text: contenido,
        width: 220,
        height: 220,
        correctLevel: QRCode.CorrectLevel.H
    });

    qrGenerado = true;
    descargar.disabled = false;

    estado.textContent = "Código QR generado correctamente.";
}

// GUARDAR EN FIREBASE
async function guardarEnFirebase(datos) {
    estado.textContent = "Guardando información...";

    await conectarFirebase();

    await addDoc(collection(db, "codigosQR"), {
        descripcion: datos.descripcion,
        numeroInventario: datos.numeroInventario,
        marca: datos.marca,
        modelo: datos.modelo,
        ubicacion: datos.ubicacion,
        centroCostos: datos.centroCostos,
        comentarios: datos.comentarios,
        contenido: datos.contenido,
        fechaCreacion: serverTimestamp()
    });

    estado.textContent = "¡Inventario guardado correctamente!";
}

// BOTON GENERAR
generar.addEventListener("click", async () => {

    const datos = {
        descripcion: descripcion.value.trim(),
        numeroInventario: numeroInventario.value.trim(),
        marca: marca.value.trim(),
        modelo: modelo.value.trim(),
        ubicacion: ubicacion.value.trim(),
        centroCostos: centroCostos.value.trim(),
        comentarios: comentarios.value.trim()
    };

    if (
        !datos.descripcion ||
        !datos.numeroInventario ||
        !datos.marca ||
        !datos.modelo ||
        !datos.ubicacion ||
        !datos.centroCostos ||
        !datos.comentarios
    ) {
        estado.textContent = "Completa todos los campos.";
        return;
    }

    datos.contenido =
        "DESCRIPCION: " + datos.descripcion + "\n" +
        "NUMERO NACIONAL DE INVENTARIO: " + datos.numeroInventario + "\n" +
        "MARCA: " + datos.marca + "\n" +
        "MODELO: " + datos.modelo + "\n" +
        "UBICACION: " + datos.ubicacion + "\n" +
        "CENTRO DE COSTOS: " + datos.centroCostos + "\n" +
        "COMENTARIOS O AVANCES: " + datos.comentarios;

    generar.disabled = true;

    try {
        generarCodigoQR(datos.contenido);
        await guardarEnFirebase(datos);

        descripcion.value = "";
        numeroInventario.value = "";
        marca.value = "";
        modelo.value = "";
        ubicacion.value = "";
        centroCostos.value = "";
        comentarios.value = "";

    } catch (error) {
        console.error("Error al guardar:", error);
        estado.textContent = "No se pudo guardar el registro en Firebase.";
    } finally {
        generar.disabled = false;
    }
});

// DESCARGAR QR
descargar.addEventListener("click", () => {
    if (!qrGenerado) return;

    const canvas = codigoQR.querySelector("canvas");
    const imagen = codigoQR.querySelector("img");

    const enlace = document.createElement("a");
    enlace.download = "inventario-hospitalario.png";

    if (canvas) {
        enlace.href = canvas.toDataURL("image/png");
    } else if (imagen) {
        enlace.href = imagen.src;
    } else {
        return;
    }

    enlace.click();
});

// INICIAR SESION
btnLogin.addEventListener("click", async () => {
    const nombre = usuario.value.trim();
    const clave = contrasena.value;

    if (nombre === "mario" && clave === "mario1") {
        mensajeLogin.textContent = "Acceso correcto.";
        mensajeLogin.style.color = "green";

        try {
            await conectarFirebase();

            login.hidden = true;
            panelInformacion.hidden = false;

            await cargarInformacion();

        } catch (error) {
            console.error(error);
            mensajeLogin.textContent =
                "No se pudo conectar con Firebase.";
        }

    } else {
        mensajeLogin.textContent =
            "Usuario o contraseña incorrectos.";

        mensajeLogin.style.color = "red";
    }
});

// MOSTRAR INFORMACION
async function cargarInformacion() {
    listaInformacion.textContent = "Cargando inventario...";

    try {
        await conectarFirebase();

        const consulta = await getDocs(
            collection(db, "codigosQR")
        );

        listaInformacion.innerHTML = "";

        if (consulta.empty) {
            listaInformacion.textContent =
                "Todavía no hay inventario registrado.";
            return;
        }

        consulta.forEach((documento) => {
            const datos = documento.data();

            const tarjeta = document.createElement("div");
            tarjeta.className = "tarjeta-inventario";

            const titulo = document.createElement("h3");
            titulo.textContent =
                datos.descripcion || "Sin descripción";

            tarjeta.appendChild(titulo);

            const campos = [
                ["Número Nacional de Inventario", datos.numeroInventario],
                ["Marca", datos.marca],
                ["Modelo", datos.modelo],
                ["Ubicación", datos.ubicacion],
                ["Centro de costos", datos.centroCostos],
                ["Comentarios o avances", datos.comentarios || datos.avance]
            ];

            campos.forEach(([nombre, valor]) => {
                const parrafo = document.createElement("p");
                parrafo.textContent =
                    nombre + ": " + (valor || "Sin información");

                tarjeta.appendChild(parrafo);
            });

            const fecha = document.createElement("small");

            fecha.textContent = datos.fechaCreacion
                ? datos.fechaCreacion.toDate().toLocaleString("es-MX")
                : "Fecha no disponible";

            tarjeta.appendChild(fecha);
            listaInformacion.appendChild(tarjeta);
        });

    } catch (error) {
        console.error("Error al consultar:", error);

        listaInformacion.textContent =
            "No se pudo cargar la información. Revisa las reglas de Firestore.";
    }
}

// CERRAR SESION
btnCerrarSesion.addEventListener("click", () => {
    panelInformacion.hidden = true;
    login.hidden = false;

    usuario.value = "";
    contrasena.value = "";
    mensajeLogin.textContent = "";
});

// INICIAR QR DE ACCESO
generarQRAcceso();
