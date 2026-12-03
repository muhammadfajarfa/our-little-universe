
// =====================================
// OUR LITTLE UNIVERSE - LOGIN SYSTEM
// =====================================

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const loginButton = document.getElementById("login-button");

// Jika sudah login, langsung masuk ke Home
async function checkExistingSession() {

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error.message);
        return;
    }

    if (data.session) {
        window.location.replace("home.html");
    }
}

checkExistingSession();


// Proses login
if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        loginMessage.textContent = "Signing in...";
        loginButton.disabled = true;

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {

            loginMessage.textContent =
                "Login failed. Please check your email and password.";

            console.error("Login error:", error.message);
            loginButton.disabled = false;
            return;

        }

        if (data.session) {
            window.location.replace("home.html");
        }

    });

}
