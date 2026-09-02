/* =====================================================
   ALUMNI PORTAL - GLOBAL THEME MANAGER
===================================================== */

function applyTheme(theme) {

    document.body.classList.remove(
        "blue",
        "neon",
        "dark"
    );

    if (theme === "neon") {

        document.body.classList.add("neon");

    } else if (theme === "dark") {

        document.body.classList.add("dark");

    } else {

        document.body.classList.add("blue");

    }

    localStorage.setItem(
        "portalTheme",
        theme
    );

    updateSelectedTheme(theme);
}


/* ================= LOAD THEME ================= */

function loadTheme() {

    const savedTheme =
        localStorage.getItem("portalTheme") || "blue";

    applyTheme(savedTheme);
}


/* ================= SELECTED CARD ================= */

function updateSelectedTheme(theme) {

    document
        .querySelectorAll(".theme-card")
        .forEach(card => {

            card.classList.remove("selected");

        });

    const selected =
        document.querySelector(
            `[data-theme="${theme}"]`
        );

    if (selected) {

        selected.classList.add("selected");

    }
}


/* ================= LOGOUT ================= */

function logout() {

    localStorage.removeItem("student");
    localStorage.removeItem("email");
    localStorage.removeItem("role");

    window.location.href =
        "login.html";
}


/* ================= PAGE LOAD ================= */

document.addEventListener(
    "DOMContentLoaded",
    loadTheme
);