const SUPABASE_URL = "https://jqqfpjacmbynkyyitvnf.supabase.co";
const SUPABASE_KEY = "sb_publishable_XMTzS_Jjdj4JyWhNoq7VJA_JxCJOdCM";

const db = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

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
    console.error(error.message);
    alert("Error al registrar usuario");
} else {
    alert("Usuario registrado correctamente");
}