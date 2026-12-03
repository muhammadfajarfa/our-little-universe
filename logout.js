
// =====================================
// OUR LITTLE UNIVERSE - LOGOUT SYSTEM
// =====================================

const logoutButton = document.getElementById("logout-button");

if (logoutButton) {

    logoutButton.addEventListener("click", async function () {

        logoutButton.disabled = true;
        logoutButton.textContent = "Signing out...";

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            console.error("Logout error:", error.message);

            alert("Logout gagal. Silakan coba lagi.");

            logoutButton.disabled = false;
            logoutButton.textContent = "Logout";

            return;
        }

        window.location.replace("index.html");

    });

}
