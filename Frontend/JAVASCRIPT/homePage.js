class DynamicContentManager {
    constructor() {
        this.currentPage = 'home';
        this.lastNavClick = 0;
        this.logoutInitialized = false;
        this._logoutClickHandler = null;
        this.init();
    }

    init() {
        this.loadNavigationHandlers();
        this.initializeSidebarToggle();
        this.initializeNotification();
        this.initializeProfile();
        this.initializeLogout();
    }
// Add this method to DynamicContentManager


    loadNavigationHandlers() {
        const sidebar = document.querySelector('.sidebar') || document;
        sidebar.addEventListener('click', (e) => {
            const link = e.target.closest('.menu-item[data-page]');
            if (!link) return;

            e.preventDefault();

            const now = Date.now();
            if (now - this.lastNavClick < 350) return;
            this.lastNavClick = now;

            const page = link.getAttribute('data-page');
            if (!page) return;

            if (page === this.currentPage) {
                // If already on home page and clicking home button again
                if (page === 'home') {
                    this.loadMissionVision();
                }
                this.updateActiveNav(link);
                return;
            }

            this.currentPage = page;
            this.updateActiveNav(link);
            this.updatePageTitle(page);
            
            // Load content based on page
            if (page === 'home') {
                this.loadMissionVision();
                this.clearFormContainer(); // Clear other content
            } else if (page === 'submission') {
                this.clearMissionVision();
                this.loadSubmissionContent();
            } else if (page === 'management') {
                this.clearMissionVision();
                this.loadManagementContent();
            }
        });
    }



    
    // Function to load Mission & Vision template - ONLY when home button is clicked
        async loadMissionVision() {
            try {
                console.log('🔍 Loading Mission & Vision template...');
                
                const missionVisionContainer = document.getElementById('missionVisionContainer');
                if (!missionVisionContainer) {
                    console.error('❌ Mission Vision Container not found');
                    return;
                }

                // Show loading state
                missionVisionContainer.innerHTML = `
                    <div class="loading-mission-vision">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>Loading Mission & Vision...</p>
                    </div>
                `;

                // Fetch the mission vision template
                const response = await fetch('/Frontend/HTML/Home.html');
                
                if (!response.ok) {
                    throw new Error('Failed to load Mission & Vision template');
                }

                const htmlContent = await response.text();
                
                // Inject the template into the container
                missionVisionContainer.innerHTML = htmlContent;
                
                console.log('✅ Mission & Vision template loaded successfully');
                
            } catch (error) {
                console.error('❌ Error loading Mission & Vision:', error);
                
                const missionVisionContainer = document.getElementById('missionVisionContainer');
                if (missionVisionContainer) {
                    missionVisionContainer.innerHTML = `
                        <div class="error-mission-vision">
                            <i class="fas fa-exclamation-triangle"></i>
                            <h3>Unable to load Mission & Vision</h3>
                            <p>Please try again later</p>
                            <button onclick="dynamicContentManager.loadMissionVision()" class="retry-btn">
                                <i class="fas fa-redo"></i> Retry
                            </button>
                        </div>
                    `;
                }
            }
        }

loadFormCSS(href) {
    // Check if already loaded - STRICT CHECK para sa Form.css lang
    const isFormCSS = href.includes('Form.css');
    
    if (isFormCSS) {
        // Check if Form.css is already loaded
        const existingFormCSS = document.querySelector('link[href*="Form.css"]');
        if (existingFormCSS) return;
        
        // Create link element
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        
        // Add data attribute to scope Form.css
        link.setAttribute('data-css-scope', 'form-only');
        
        // Apply scoping to prevent affecting mission/vision
        this.scopeFormCSS(link);
        
        document.head.appendChild(link);
        console.log('✅ Form CSS loaded (scoped):', href);
    } else {
        // For non-Form CSS, load normally
        if ([...document.styleSheets].some(sheet => sheet.href && sheet.href.includes(href))) return;
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
        console.log('✅ CSS loaded:', href);
    }
}


loadFormJS(src) {
    return new Promise((resolve, reject) => {
        if ([...document.scripts].some(s => s.src && s.src.includes(src))) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        
        // Add data attribute to identify form JS
        script.setAttribute('data-js-scope', 'form-only');
        
        script.onload = () => {
            console.log('✅ Form JS loaded:', src);
            if (typeof window.initializeCapstoneForm === 'function') {
                window.initializeCapstoneForm();
            }
            resolve();
        };
        script.onerror = () => reject(new Error('Failed to load Form JS: ' + src));
        document.body.appendChild(script);
    });
}
    // Function to load submission content
async loadSubmissionContent() {
    const formContainer = document.getElementById('formContainer');
    if (!formContainer) return;

    try {
        // Show loading state
        formContainer.innerHTML = `
            <div class="loading-submission">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading Submission Form...</p>
            </div>
        `;

        // 1️⃣ Load HTML
        console.log('🔍 Fetching Form HTML...');
        const htmlResponse = await fetch('/Frontend/HTML/Submission/Form.html');
        if (!htmlResponse.ok) throw new Error(`Failed to load Form HTML: ${htmlResponse.status}`);
        const htmlContent = await htmlResponse.text();
        formContainer.innerHTML = htmlContent;
        console.log('✅ Form HTML loaded');

        // 2️⃣ Load CSS dynamically
        console.log('🔍 Loading Form CSS...');
        this.loadFormCSS('/Frontend/CSS/Submission/Form.css');

        // 3️⃣ Load JS dynamically
        console.log('🔍 Loading Form JS...');
        await this.loadFormJS('/Frontend/JAVASCRIPT/Submission/Form.js');

        // 4️⃣ Confirm initialization
        if (typeof window.initializeCapstoneForm === 'function') {
            console.log('🚀 Initializing Form JS...');
            window.initializeCapstoneForm();
        } else {
            console.warn('⚠️ initializeCapstoneForm() not found! Make sure it is defined in Form.js as window.initializeCapstoneForm.');
        }

        console.log('✅ Submission Form fully loaded!');
    } catch (err) {
        console.error('❌ Error loading Submission Form:', err);
        formContainer.innerHTML = `
            <div class="error-submission">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Unable to load Submission Form</h3>
                <p>Please try again later</p>
                <button onclick="dynamicContentManager.loadSubmissionContent()" class="retry-btn">
                    <i class="fas fa-redo"></i> Retry
                </button>
            </div>
        `;
    }
} 


    // Function to load management content
       // Function to load management content
      // ✅ UPDATED: Function to load management content dynamically
// ✅ UPDATED: Function to load management content dynamically
// ================================
// MANAGEMENT PAGE LOADER
// ================================
async loadManagementContent() {
    const formContainer = document.getElementById('formContainer');
    if (!formContainer) return;

    try {
        // Loading State
        formContainer.innerHTML = `
            <div class="loading-management">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading Management Page...</p>
            </div>
        `;

        console.log('🔍 Fetching Management HTML...');

        // 1️⃣ Load HTML
        const htmlResponse = await fetch('/Frontend/HTML/Management/Management.html');
        if (!htmlResponse.ok) throw new Error(`Failed to load HTML: ${htmlResponse.status}`);

        const htmlContent = await htmlResponse.text();
        formContainer.innerHTML = htmlContent;
        console.log('✅ Management HTML loaded');

        // 2️⃣ Load CSS only once
        this.loadManagementCSS("/Frontend/CSS/Management/Management.css");

        // 3️⃣ Load JS once and wait
        await this.loadManagementJS("/Frontend/JAVASCRIPT/Management/Management.js");

        // 4️⃣ Initialize Management.js
        if (typeof window.initializeManagement === "function") {
            console.log("🚀 Initializing Management...");
            window.initializeManagement();
        } else {
            console.warn("⚠ initializeManagement() not found in Management.js");
        }

        console.log('✅ Management Page fully loaded!');
    } catch (err) {
        console.error("❌ Error loading Management:", err);
    }
}

loadManagementJS(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.dataset.jsScope = "management-only";

        script.onload = () => {
            console.log("✅ JS loaded:", src);
            resolve();
        };
        script.onerror = () => reject(new Error("Failed to load JS: " + src));

        document.body.appendChild(script);
    });
}

loadManagementCSS(href) {
    // Check if CSS is already loaded
    if ([...document.styleSheets].some(s => s.href && s.href.includes("Management.css"))) {
        console.log("⏭ CSS already loaded");
        return;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.cssScope = "management-only";

    document.head.appendChild(link);
    console.log("✅ CSS loaded:", href);
}

    // Function to clear Mission & Vision content
    clearMissionVision() {
        const missionVisionContainer = document.getElementById('missionVisionContainer');
        if (missionVisionContainer) {
            missionVisionContainer.innerHTML = '';
        }
    }

    // Function to clear form container
    clearFormContainer() {
        const formContainer = document.getElementById('formContainer');
        if (formContainer) {
            formContainer.innerHTML = '';
        }
    }
    

    updatePageTitle(page) {
        const titleMap = {
            'home': 'Home',
            'submission': 'Submission',
            'management': 'Management'
        };

        const pageTitle = document.getElementById('dynamicPageTitle');
        if (pageTitle) pageTitle.textContent = titleMap[page] || 'E-Capstone';
    }

    updateActiveNav(clickedLink) {
        const allItems = document.querySelectorAll('.menu-item');
        allItems.forEach(item => item.classList.remove('active'));
        clickedLink.classList.add('active');
    }

    initializeNotification() {
        const notificationBtn = document.querySelector(".notification-btn");
        if (notificationBtn) {
            notificationBtn.addEventListener("click", () => alert("You have 3 new notifications"));
        }
    }

    initializeProfile() {
        const profileBtn = document.querySelector(".profile-btn");
        if (profileBtn) {
            profileBtn.addEventListener("click", () => {
                console.log('Profile clicked - redirecting to profile page');
                window.location.href = "/Frontend/HTML/profile.html";
            });
        }
    }

    initializeLogout() {
        if (this.logoutInitialized) return;
        this.logoutInitialized = true;

        console.log('🔄 Initializing logout functionality');

        const logoutBtn = document.getElementById("logoutBtn");
        let logoutPopup = document.getElementById("logoutPopup");

        if (!logoutBtn || !logoutPopup) {
            console.error('❌ Logout elements not found!');
            return;
        }

        if (logoutPopup.parentElement !== document.body) {
            try { 
                document.body.appendChild(logoutPopup); 
                console.log('📌 Moved logoutPopup to document.body'); 
            } catch (err) { 
                console.warn(err); 
            }
        }

        // Defensive styles
        logoutPopup.style.position = 'fixed';
        logoutPopup.style.left = '0';
        logoutPopup.style.top = '0';
        logoutPopup.style.right = '0';
        logoutPopup.style.bottom = '0';
        logoutPopup.style.zIndex = '120000';

        const popupContent = logoutPopup.querySelector('.popup-content');
        if (popupContent) popupContent.style.zIndex = '120001';

        // delegated click handler bound once
        this._logoutClickHandler = (e) => {
            if (e.target.id === 'logoutBtn' || e.target.closest('#logoutBtn')) {
                e.preventDefault();
                e.stopPropagation();
                this.openLogoutPopup();
            }
        };
        document.addEventListener('click', this._logoutClickHandler);

        const confirmBtn = logoutPopup.querySelector(".confirm-logout");
        const cancelBtn = logoutPopup.querySelector(".cancel-logout");

        // initial state: non-blocking while hidden
        logoutPopup.style.pointerEvents = 'none';

        this.openLogoutPopup = () => {
            if (logoutPopup.parentElement !== document.body) {
                try { document.body.appendChild(logoutPopup); } catch (err) { /* ignore */ }
            }

            // inline fallback (makes sure it's visible if other CSS overrides)
            logoutPopup.style.pointerEvents = 'auto';
            logoutPopup.style.opacity = '1';
            logoutPopup.style.visibility = 'visible';
            if (popupContent) {
                popupContent.style.opacity = '1';
                popupContent.style.visibility = 'visible';
                popupContent.style.transform = 'translateY(0) scale(1)';
                popupContent.style.zIndex = '120001';
            }

            logoutPopup.classList.add("show", "force-show");
            logoutPopup.setAttribute("aria-hidden", "false");
            document.documentElement.style.overflow = 'hidden';
            document.body.style.overflow = 'hidden';
            if (cancelBtn) cancelBtn.focus();
            console.log('📱 Opening logout popup...');
        };

        this.closeLogoutPopup = () => {
            logoutPopup.classList.remove("show", "force-show");
            logoutPopup.setAttribute("aria-hidden", "true");
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
            logoutPopup.style.pointerEvents = 'none';
            // clean inline fallback styles
            logoutPopup.style.opacity = '';
            logoutPopup.style.visibility = '';
            if (popupContent) {
                popupContent.style.opacity = '';
                popupContent.style.visibility = '';
                popupContent.style.transform = '';
            }
            console.log('📴 Closed logout popup');
        };

        const performSmoothLogout = () => {
            console.log('🚪 Performing logout...');
            if (!confirmBtn) return;
            const originalText = confirmBtn.innerHTML;
            confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
            confirmBtn.disabled = true;
            if (cancelBtn) cancelBtn.disabled = true;
            const dashboard = document.querySelector(".dashboard-container");
            if (dashboard) dashboard.style.opacity = "0";
            setTimeout(() => {
                window.location.href = "/Frontend/HTML/logIn.html";
            }, 200);
        };

        if (confirmBtn) confirmBtn.onclick = performSmoothLogout;
        if (cancelBtn) cancelBtn.onclick = this.closeLogoutPopup;

        document.addEventListener("keydown", (e) => { 
            if (e.key === "Escape") this.closeLogoutPopup(); 
        });

        console.log('✅ Logout functionality initialized');
    }

    initializeSidebarToggle() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.querySelector('.sidebar');
        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
        }
    }
}

// ================================
// UTILITY FUNCTIONS (Outside Class)
// ================================

// Utility to load JS only once
function loadJSOnce(path) {
    return new Promise(resolve => {
        if (document.querySelector(`script[src="${path}"]`)) resolve();
        else {
            const script = document.createElement("script");
            script.src = path;
            script.onload = resolve;
            document.body.appendChild(script);
        }
    });
}


// Load dynamic capstone view page
async function openDynamicPage(id) {
    const container = document.getElementById("formContainer");

    try {
        // Load HTML
        const htmlRes = await fetch("/Frontend/HTML/ViewManagement.html");
        const htmlContent = await htmlRes.text();
        container.innerHTML = htmlContent;

        // Load JS (tama na extension)
        await loadJSOnce("/Frontend/JAVASCRIPT/Management/ViewManagement.js");

        // Initialize page
        if (typeof window.initializeViewCapstone === "function") {
            window.initializeViewCapstone(id);
        }

    } catch (err) {
        console.error("❌ Error loading dynamic page:", err);
        container.innerHTML = `<p>Error loading page</p>`;
    }
}

// Make it globally accessible
let dynamicContentManager;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    dynamicContentManager = new DynamicContentManager();
    
    // Load Mission & Vision immediately on page load
    dynamicContentManager.loadMissionVision();
});


