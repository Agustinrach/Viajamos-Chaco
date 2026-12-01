
const SUPABASE_URL = "https://jqqfpjacmbynkyyitvnf.supabase.co";
const SUPABASE_KEY = "sb_publishable_XMTzS_Jjdj4JyWhNoq7VJA_JxCJOdCM";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const formRegistro = document.getElementById("form-registro");

formRegistro.addEventListener("submit", async function(evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre-registro").value.trim();
    const apellido = document.getElementById("apellido-registro").value.trim();
    const correo = document.getElementById("correo-registro").value.trim();
    const contraseña = document.getElementById("clave-registro").value;

    const mensaje = document.getElementById("mensaje-registro");

    mensaje.textContent = "Registrando usuario...";

    const { data, error } = await db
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
        mensaje.textContent = "¡Usuario registrado correctamente!";
        formRegistro.reset();
    }
});
