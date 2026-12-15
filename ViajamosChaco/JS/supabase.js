
const SUPABASE_URL = "https://jqqfpjacmbynkyyitvnf.supabase.co";
const SUPABASE_KEY = "sb_publishable_XMTzS_Jjdj4JyWhNoq7VJA_JxCJOdCM";



const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase conectado correctamente");

// ==========================================
// INICIO DE SESIÓN Y REGISTRO
// ==========================================

const registroForm = document.getElementById("form-registro");
const loginForm = document.getElementById("form-login");
const botonLoginHeader = document.getElementById("abrir-login");

function actualizarEstadoUsuario() {
    if (!botonLoginHeader) return;

    const sesionGuardada = localStorage.getItem("usuarioChacoComparte");

    if (sesionGuardada) {
        const usuario = JSON.parse(sesionGuardada);
        botonLoginHeader.textContent = `Hola, ${usuario.nombre} (Salir)`;
    } else {
        botonLoginHeader.textContent = "Iniciar Sesión / Registro";
    }
}

actualizarEstadoUsuario();

// Cerrar sesión desde el botón del encabezado
if (botonLoginHeader) {
    botonLoginHeader.addEventListener("click", function () {
        const sesionGuardada = localStorage.getItem("usuarioChacoComparte");

        if (sesionGuardada) {
            localStorage.removeItem("usuarioChacoComparte");
            actualizarEstadoUsuario();
            alert("Cerraste sesión correctamente.");
        }
    });
}

// REGISTRO
if (registroForm) {
    registroForm.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const nombre = document.getElementById("nombre-registro").value.trim();
        const apellido = document.getElementById("apellido-registro").value.trim();
        const correo = document.getElementById("correo-registro").value.trim();
        const contraseña = document.getElementById("clave-registro").value;

        const mensaje = document.getElementById("mensaje-registro");

        mensaje.textContent = "Registrando usuario...";

        try {
            const { data: existente, error: errorConsulta } = await db
                .from("Usuarios")
                .select("correo")
                .eq("correo", correo);

            if (errorConsulta) throw errorConsulta;

            if (existente && existente.length > 0) {
                mensaje.textContent = "Ese correo ya está registrado.";
                return;
            }

            const { error } = await db
                .from("Usuarios")
                .insert([{
                    nombre: nombre,
                    apellido: apellido,
                    correo: correo,
                    contraseña: contraseña
                }]);

            if (error) throw error;

            mensaje.textContent = "¡Registro exitoso!";
            registroForm.reset();

        } catch (error) {
            console.error("Error en el registro:", error);
            mensaje.textContent = "Error al registrarse: " + error.message;
        }
    });
}

// LOGIN
if (loginForm) {
    loginForm.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const correo = document.getElementById("correo-login").value.trim();
        const contraseña = document.getElementById("clave-login").value;

        const mensaje = document.getElementById("mensaje-login");

        mensaje.textContent = "Iniciando sesión...";

        try {
            const { data, error } = await db
                .from("Usuarios")
                .select("*")
                .eq("correo", correo)
                .eq("contraseña", contraseña)
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                mensaje.textContent = "Correo o contraseña incorrectos.";
                return;
            }

            localStorage.setItem("usuarioChacoComparte", JSON.stringify({
                nombre: data.nombre,
                apellido: data.apellido,
                correo: data.correo
            }));

            actualizarEstadoUsuario();

            mensaje.textContent = "¡Bienvenido!";

            setTimeout(() => {
                const modal = document.getElementById("modal-login");

                if (modal) {
                    modal.style.display = "none";
                }
            }, 1000);

        } catch (error) {
            console.error("Error al iniciar sesión:", error);
            mensaje.textContent = "Error: " + error.message;
        }
    });
}

// ==========================================
// PUBLICAR VIAJE
// ==========================================

const formularioViaje = document.getElementById("formulario-viaje");

if (formularioViaje) {
    console.log("Formulario de publicación encontrado.");

    const campoFecha = document.getElementById("fecha");

    if (campoFecha) {
        const hoy = new Date();
        const año = hoy.getFullYear();
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia = String(hoy.getDate()).padStart(2, "0");

        campoFecha.min = `${año}-${mes}-${dia}`;
    }

    formularioViaje.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const boton = formularioViaje.querySelector("button[type='submit']");
        const mensaje = document.getElementById("mensaje");

        boton.disabled = true;
        mensaje.textContent = "Publicando viaje...";

        const viaje = {
            nombre_conductor: document.getElementById("conductor").value.trim(),
            origen: document.getElementById("origen").value.trim(),
            destino: document.getElementById("destino").value.trim(),
            fecha: document.getElementById("fecha").value,
            hora: document.getElementById("hora").value,
            asientos_disponibles: Number(document.getElementById("asientos").value),
            precio_por_pasajero: Number(document.getElementById("precio").value),
            descripcion: document.getElementById("descripcion").value.trim()
        };

        try {
            // Validar ciudades
            if (viaje.origen.toLowerCase() === viaje.destino.toLowerCase()) {
                throw new Error("El origen y el destino no pueden ser iguales.");
            }

            // Validar fecha y hora
            const fechaSalida = new Date(`${viaje.fecha}T${viaje.hora}`);
            
            if (Number.isNaN(fechaSalida.getTime()) || fechaSalida <= new Date()) {
                throw new Error("La fecha y hora del viaje deben ser futuras.");
            }

            console.log("Datos del viaje:", viaje);

            const { data, error } = await db
                .from("viaje")
                .insert([viaje])
                .select();

            if (error) throw error;

            console.log("Viaje publicado:", data);

            mensaje.textContent = "¡Tu viaje fue publicado correctamente!";
            formularioViaje.reset();

            if (campoFecha) {
                const hoy = new Date();
                campoFecha.min = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
            }

        } catch (error) {
            console.error("Error al publicar:", error);
            mensaje.textContent = "Error al publicar: " + error.message;

        } finally {
            boton.disabled = false;
        }
    });

} else {
    console.log("Esta página no tiene formulario de publicación.");
}
