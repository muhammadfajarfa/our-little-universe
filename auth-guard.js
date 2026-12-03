
 // =====================================
 // OUR LITTLE UNIVERSE - AUTH GUARD
 // =====================================

(async function protectPage() {

    // Periksa apakah pengguna sudah login
    const { data, error } = await supabaseClient.auth.getSession();

    // Jika terjadi error atau belum login
    if (error || !data.session) {
        window.location.replace("index.html");
        return;
    }

    // Jika sudah login, tampilkan halaman
    document.body.classList.remove("auth-checking");

})();
