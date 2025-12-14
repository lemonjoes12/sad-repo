document.addEventListener("DOMContentLoaded", () => {
    // ===== Sidebar & menu toggles =====
    const dropdownToggles = document.querySelectorAll(".menu-item.dropdown-toggle");
    dropdownToggles.forEach(toggle => {
        const submenu = toggle.nextElementSibling;
        if (!submenu || !submenu.classList.contains("submenu")) return;
        toggle.addEventListener("click", e => {
            e.stopPropagation();
            toggle.classList.toggle("open");                  
            submenu.classList.toggle("show");
        });
    });

    const menuItems = document.querySelectorAll('.dropdown-toggle');
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            item.classList.toggle('active');
        });
    });

    // ===== Notification button =====
    const notificationBtn = document.querySelector(".notification-btn");
    if (notificationBtn) {
        notificationBtn.addEventListener("click", () => {
            alert("You have 3 new notifications");
        });
    }

    // ===== Profile button =====
    const profileBtn = document.querySelector(".profile-btn");
    if (profileBtn) {
        profileBtn.addEventListener("click", () => {
            window.location.href = "/Frontend/HTML/profile.html";
        });
    }

    // ===== Active menu item =====
    const currentPage = window.location.pathname;
    const menuLinks = document.querySelectorAll(".menu-item[href], .submenu-item[href]");
    menuLinks.forEach(link => {
        if (currentPage.includes(link.getAttribute("href"))) {
            link.classList.add("active");
            const parent = link.closest(".submenu");
            if (parent) {
                parent.classList.add("show");
                const toggle = parent.previousElementSibling;
                if (toggle && toggle.classList.contains("dropdown-toggle")) {
                    toggle.classList.add("open");
                }
            }
        }
    });

    // ===== Logout popup =====
    const logoutBtn = document.getElementById("logoutBtn");
    const logoutPopup = document.getElementById("logoutPopup");
    const confirmBtn = logoutPopup?.querySelector(".confirm-logout");
    const cancelBtn = logoutPopup?.querySelector(".cancel-logout");

    function openLogoutPopup() {
        if (!logoutPopup) return;
        logoutPopup.classList.add("show");
        logoutPopup.setAttribute("aria-hidden", "false");
        cancelBtn?.focus();
    }

    function closeLogoutPopup() {
        if (!logoutPopup) return;
        logoutPopup.classList.remove("show");
        logoutPopup.setAttribute("aria-hidden", "true");
    }

    function performSmoothLogout() {
        if (!confirmBtn) return;
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
        confirmBtn.disabled = true;
        if (cancelBtn) cancelBtn.disabled = true;
        const dashboard = document.querySelector(".dashboard-container");
        if (dashboard) dashboard.style.opacity = "0";
        setTimeout(() => {
            window.location.href = "/Frontend/HTML/logIn.html";
        }, 200);
    }

    logoutBtn?.addEventListener("click", e => { e.preventDefault(); openLogoutPopup(); });
    confirmBtn?.addEventListener("click", performSmoothLogout);
    cancelBtn?.addEventListener("click", closeLogoutPopup);
    document.addEventListener("click", e => {
        if (logoutPopup?.classList.contains("show") && e.target === logoutPopup) closeLogoutPopup();
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeLogoutPopup(); });

    // ===== Profile elements (global) =====
    const profileAvatarImage = document.getElementById('profileAvatarImage');
    const defaultCircle = document.querySelector('.default-circle');
    const fullnameField = document.getElementById("Fullname");
    const emailField = document.getElementById("email");
    const idNumberField = document.getElementById("idnumber");

    // Load saved data from localStorage
    function updateProfileDisplay() {
    const savedId = localStorage.getItem("adminId");
    const savedPhoto = savedId ? localStorage.getItem("profilePhoto_" + savedId) : null;
    const savedEmail = localStorage.getItem("userEmail");
    const savedName = localStorage.getItem("adminName");

    if (savedPhoto) {
        defaultCircle.style.display = "none";
        profileAvatarImage.src = savedPhoto + "?t=" + new Date().getTime(); // prevent caching
        profileAvatarImage.style.display = "block";
    } else {
        profileAvatarImage.style.display = "none";
        defaultCircle.style.display = "flex";
    }

    if (emailField) emailField.value = savedEmail || "";
    if (fullnameField) fullnameField.value = savedName || "";
    if (idNumberField) idNumberField.value = savedId || "";
}

    updateProfileDisplay();

    // ===== Edit profile overlay =====
    const editProfileBtn = document.getElementById('editProfileBtn');
    const editProfileOverlay = document.getElementById('editProfileOverlay');
    const cancelEdit = document.getElementById('cancelEdit');
    const editProfileForm = document.getElementById('editProfileForm');

    const editPhoto = document.getElementById('editPhoto');
    const editFullname = document.getElementById('editFullname');
    const editIdNumber = document.getElementById('editIdNumber');
    const previewImage = document.getElementById('previewImage');
    const defaultAvatar = document.querySelector('.default-avatar');

    editProfileBtn.addEventListener('click', () => {
        editFullname.value = localStorage.getItem("adminName") || "";
        editIdNumber.value = localStorage.getItem("adminId") || "";

        previewImage.style.display = 'none';
        defaultAvatar.style.display = 'flex';
        editProfileOverlay.classList.add('active');
    });

    cancelEdit.addEventListener('click', () => editProfileOverlay.classList.remove('active'));

    editPhoto.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(ev) {
            previewImage.src = ev.target.result;
            previewImage.style.display = 'block';
            defaultAvatar.style.display = 'none';
        }
        reader.readAsDataURL(file);
    });

    // Form submission
    editProfileForm.addEventListener('submit', function(e) {
    e.preventDefault();

    if (!editFullname.value.trim() || !editIdNumber.value.trim()) {
        alert("Please fill in all fields.");
        return;
    }

    const formData = new FormData();
    formData.append("adminName", editFullname.value);
    formData.append("adminId", editIdNumber.value);
    formData.append("email", localStorage.getItem("userEmail")); // needed for backend lookup
    if (editPhoto.files[0]) {
        formData.append("profilePicture", editPhoto.files[0]);
    }

    axios.post("http://192.168.100.4:8080/api/auth/change-profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true // if using session
    })
    .then(response => {
        console.log("Profile updated:", response.data);
        // Update localStorage with backend response
        localStorage.setItem("adminId", response.data.adminId);
        localStorage.setItem("adminName", response.data.adminName);
        if (response.data.profilePicture) {
    localStorage.setItem("profilePhoto_" + response.data.adminId, response.data.profilePicture);
}

        updateProfileDisplay(); // refresh UI
        editProfileOverlay.classList.remove('active');
        alert("Profile updated successfully!");
    })
    .catch(error => {
        console.error(error);
        alert("Failed to update profile");
    });
});
});
