const SUPABASE_URL = "https://jqqfpjacmbynkyyitvnf.supabase.co";
const SUPABASE_KEY = "sb_publishable_XMTzS_Jjdj4JyWhNoq7VJA_JxCJOdCM";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const registroForm = document.getElementById("form-registro");
const loginForm = document.getElementById("form-login");
const botonLoginHeader = document.getElementById("abrir-login");

function actualizarEstadoUsuario() {
    const sesionGuardada = localStorage.getItem("usuarioChacoComparte");
    if (!botonLoginHeader) return;

    if (sesionGuardada) {
        const usuario = JSON.parse(sesionGuardada);
        botonLoginHeader.textContent = `Hola, ${usuario.nombre} (Salir)`;
    } else {
        botonLoginHeader.textContent = "Iniciar Sesión / Registro";
    }
}

// REGISTRO DE USUARIO
if (registroForm) {
    registroForm.addEventListener("submit", async function(evento) {
        evento.preventDefault();

        const nombre = document.getElementById("nombre-registro").value.trim();
        const apellido = document.getElementById("apellido-registro").value.trim();
        const correo = document.getElementById("correo-registro").value.trim().toLowerCase();
        const contraseña = document.getElementById("clave-registro").value;
        const mensaje = document.getElementById("mensaje-registro");

        mensaje.textContent = "Registrando usuario...";

        const { data: existente, error: errorBusqueda } = await db
            .from("Usuarios")
            .select("correo")
            .eq("correo", correo)
            .maybeSingle();

        if (errorBusqueda) {
            console.error(errorBusqueda);
            mensaje.textContent = "Error al verificar el correo: " + errorBusqueda.message;
            return;
        }

        if (existente) {
            mensaje.textContent = "Ese correo electrónico ya está registrado.";
            return;
        }

        const { error } = await db
            .from("Usuarios")
            .insert([
                {
                    nombre: nombre,
                    apellido: apellido,
                    correo: correo,
                    contraseña: contraseña
                }
            ]);

        if (error) {
            console.error(error);
            mensaje.textContent = "Error al registrar: " + error.message;
        } else {
            mensaje.textContent = "¡Usuario registrado correctamente! Ya podés iniciar sesión.";
            registroForm.reset();
        }
    });
}

// INICIO DE SESIÓN
if (loginForm) {
    loginForm.addEventListener("submit", async function(evento) {
        evento.preventDefault();

        const correo = document.getElementById("correo-login").value.trim().toLowerCase();
        const contraseña = document.getElementById("clave-login").value;
        const mensaje = document.getElementById("mensaje-login");

        mensaje.textContent = "Verificando credenciales...";

        const { data: usuario, error } = await db
            .from("Usuarios")
            .select("*")
            .eq("correo", correo)
            .eq("contraseña", contraseña)
            .maybeSingle();

        if (error) {
            console.error(error);
            mensaje.textContent = "Error al iniciar sesión: " + error.message;
            return;
        }

        if (!usuario) {
            mensaje.textContent = "Correo o contraseña incorrectos.";
            return;
        }

        localStorage.setItem("usuarioChacoComparte", JSON.stringify({
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            correo: usuario.correo
        }));

        const campoConductor = document.getElementById("nombre-conductor");
        if (campoConductor && !campoConductor.value) {
            campoConductor.value = `${usuario.nombre} ${usuario.apellido}`.trim();
        }

        mensaje.textContent = `¡Bienvenido, ${usuario.nombre}!`;
        actualizarEstadoUsuario();

        setTimeout(() => {
            const modalLogin = document.getElementById("modal-login");
            if (modalLogin) {
                modalLogin.classList.remove("mostrar");
                modalLogin.setAttribute("aria-hidden", "true");
                document.body.classList.remove("modal-abierto");
            }
            loginForm.reset();
            mensaje.textContent = "";
        }, 800);
    });
}

actualizarEstadoUsuario();

/* =====================================
   PUBLICAR VIAJES EN LA TABLA "viaje"
===================================== */

const publicarForm = document.getElementById("form-publicar");

if (publicarForm) {
    publicarForm.addEventListener("submit", async function(evento) {
        evento.preventDefault();

        const mensaje = document.getElementById("mensaje-publicar");

        const origen = document.getElementById("origen-viaje").value;
        const destino = document.getElementById("destino-viaje").value;

        if (origen === destino) {
            mensaje.textContent = "El origen y el destino deben ser diferentes.";
            return;
        }

        const viaje = {
            nombre_conductor: document.getElementById("nombre-conductor").value.trim(),
            origen: origen,
            destino: destino,
            fecha: document.getElementById("fecha-viaje").value,
            hora: document.getElementById("hora-viaje").value,
            asientos_disponibles: Number(
                document.getElementById("asientos-viaje").value
            ),
            precio_por_pasajero: Number(
                document.getElementById("precio-viaje").value
            ),
            descripcion: document.getElementById("detalles-viaje").value.trim()
        };

        mensaje.textContent = "Publicando viaje...";

        const boton = publicarForm.querySelector(
            ".boton-enviar-viaje"
        );

        boton.disabled = true;

        const { error } = await db
            .from("viaje")
            .insert([viaje]);

        boton.disabled = false;

        if (error) {
            console.error("Error de Supabase:", error);
            mensaje.textContent =
                "No se pudo publicar el viaje: " + error.message;
            return;
        }

        publicarForm.reset();
        mensaje.textContent = "";

        const modal = document.getElementById("modal-publicar");

        if (modal) {
            modal.classList.remove("mostrar");
            modal.setAttribute("aria-hidden", "true");
        }

        document.body.classList.remove("modal-viaje-abierto");

        alert("¡Tu viaje se publicó correctamente!");
    });
}