// ============================================
// UpdateManagement.js - Update Capstone Project
// ============================================

let currentProjectId = null;
let members = [];

const categoryNameToValue = {
    "Application Development": "IOT",
    "Web App Development": "WEB_APPLICATION",
    "Game Development": "GAME_DEVELOPMENT",
    "Internet of Things": "MOBILE_APPLICATION"
};

// Main initialization function
function initializeUpdatePage(projectId) {
    console.log("🚀 UpdateManagement initialized with ID:", projectId);
    
    currentProjectId = projectId;
    setupEventListeners();
    loadProjectData(projectId);
}

// Load project data from API
async function loadProjectData(projectId) {
    try {
        console.log("Fetching project data for ID:", projectId);
        const response = await axios.get(`http://localhost:8080/api/capstone/view-capstone/${projectId}`);
        const project = response.data;

        console.log("Project data loaded:", project);

        // Populate form fields
        populateForm(project);

        // Load members
        if (project.student && Array.isArray(project.student)) {
            members = project.student.map(s => ({
                name: s.name,
                section: s.courseSection,
                email: s.email
            }));
            renderMembersTable();
        }

    } catch (error) {
        console.error("Error loading project data:", error);
        showError("Failed to load project data. Please try again.");
    }
}

// Populate form with project data
function populateForm(project) {
    // Basic Information
    const titleInput = document.getElementById("projectTitle");
    const yearSelect = document.getElementById("year");
    const professorInput = document.getElementById("professor");
    const categorySelect = document.getElementById("category");
    const abstractTextarea = document.getElementById("abstract");
    const projectStatus = document.getElementById("projectStatus");
   
    if (titleInput) titleInput.value = project.title || "";
    if (yearSelect) yearSelect.value = project.year || "";
    if (professorInput) professorInput.value = project.professor || "";

    if (categorySelect && project.categoryName) {
        categorySelect.value = categoryNameToValue[project.categoryName] || "";
    }

    if (abstractTextarea) abstractTextarea.value = project.abstractDescription || "";
    if (projectStatus) projectStatus.value = project.capstoneStatus || "";
}

// Setup event listeners
function setupEventListeners() {
    console.log("Setting up event listeners...");
    
    // Form submission
    const updateForm = document.getElementById("updateForm");
    if (updateForm) {
        updateForm.addEventListener("submit", function(e) {
            e.preventDefault();
            handleFormSubmit();
        });
    }
    
    // Cancel button
    const cancelBtn = document.getElementById("cancelBtn");
    if (cancelBtn) {
        cancelBtn.onclick = function() {
          
                goBackToManagement();
            
        };
    }
    
    // Back button
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.onclick = async function(e) {
            e.preventDefault();
          
            goBackToManagement();
        }
    }
    
    // Add member button
    const addBtn = document.getElementById("btnAddMember");
    if (addBtn) {
        addBtn.onclick = function() {
            const name = document.getElementById("memberName").value.trim();
            const section = document.getElementById("memberSection").value.trim();
            const email = document.getElementById("memberEmail").value.trim();

            if (!name || !section || !email) {
                alert("Please fill out all fields!");
                return;
            }

            members.push({ name, section, email });
            renderMembersTable();
            
            // Clear inputs
            document.getElementById("memberName").value = "";
            document.getElementById("memberSection").value = "";
            document.getElementById("memberEmail").value = "";
        };
    }
}

// Render members table
function renderMembersTable() {
    const tbody = document.getElementById("membersTableBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (members.length === 0) {
        tbody.innerHTML = `
            <tr class="no-members">
                <td colspan="5">
                    <i class="fas fa-users"></i>
                    <p>No members added yet</p>
                </td>
            </tr>
        `;
        document.getElementById("memberCount").textContent = "0 members";
        return;
    }

    members.forEach((member, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${member.name}</td>
            <td>${member.section}</td>
            <td>${member.email}</td>
            <td>
                <button type="button" class="edit-member"><i class="fas fa-edit"></i></button>
                <button type="button" class="remove-member"><i class="fas fa-times"></i></button>
            </td>
        `;

        // Edit member
        row.querySelector(".edit-member").onclick = () => {
            document.getElementById("memberName").value = member.name;
            document.getElementById("memberSection").value = member.section;
            document.getElementById("memberEmail").value = member.email;
            members.splice(index, 1);
            renderMembersTable();
        };

        // Remove member
        row.querySelector(".remove-member").onclick = () => {
            if (confirm("Remove this member?")) {
                members.splice(index, 1);
                renderMembersTable();
            }
        };

        tbody.appendChild(row);
    });

    document.getElementById("memberCount").textContent = `${members.length} members`;
}

// Handle form submission
async function handleFormSubmit() {
    if (!validateForm()) return;

    const categoryMap = {
        "WEB_APPLICATION": 2,
        "MOBILE_APPLICATION": 1,
        "GAME_DEVELOPMENT": 3,
        "IOT": 4,
    };
    
    const categoryValue = document.getElementById("category").value;
    const categoryId = categoryMap[categoryValue] || 1;

    const formattedMembers = members.map(member => ({
        name: member.name,
        courseSection: member.section,
        email: member.email
    }));

    const capstoneRequest = {
        title: document.getElementById("projectTitle").value.trim(),
        year: document.getElementById("year").value.trim(),
        professor: document.getElementById("professor").value.trim(),
        abstractDescription: document.getElementById("abstract").value.trim(),
        capstoneStatus: document.getElementById("projectStatus").value,
        categoryId: categoryId,
        students: formattedMembers
    };

    console.log("Updating project:", capstoneRequest);

    try {
        const submitBtn = document.getElementById("updateBtn");
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
            submitBtn.disabled = true;
        }

        const response = await axios.put(
            `http://localhost:8080/api/capstone/update-capstone/${currentProjectId}`,
            capstoneRequest,
            { 
                headers: { 
                    'Content-Type': 'application/json' 
                } 
            }
        );

        console.log("Update successful:", response.data);
        
        alert("Project updated successfully!");
        goBackToManagement();

    } catch (error) {
        console.error("Update failed:", error);
        
        if (error.response) {
            console.error("Response error:", error.response.data);
            showError(`Update failed: ${error.response.data.message || JSON.stringify(error.response.data) || 'Unknown error'}`);
        } else if (error.request) {
            console.error("No response received:", error.request);
            showError("No response from server. Check network connection.");
        } else {
            showError(`Update failed: ${error.message || 'Unknown error'}`);
        }
    } finally {
        const submitBtn = document.getElementById("updateBtn");
        if (submitBtn) {
            submitBtn.innerHTML = 'Update Project';
            submitBtn.disabled = false;
        }
    }
}

// Validate form
function validateForm() {
    const title = document.getElementById("projectTitle")?.value.trim();
    const year = document.getElementById("year")?.value.trim();
    const professor = document.getElementById("professor")?.value.trim();
    const category = document.getElementById("category")?.value;
    const abstract = document.getElementById("abstract")?.value.trim();
    const status = document.getElementById("projectStatus")?.value;

    const errors = [];

    if (!title) errors.push("Project title is required");
    if (!year) errors.push("Year is required");
    if (!professor) errors.push("Professor name is required");
    if (!category) errors.push("Category is required");
    if (!abstract) errors.push("Abstract is required");
    if (!status) errors.push("Project status is required");
    if (!members || members.length === 0) {
        errors.push("At least one group member is required");
    }

    if (errors.length > 0) {
        showError(errors.join("\n"));
        return false;
    }

    return true;
}

// Navigate back to management - FIXED (same as ViewManagement.js)
async function goBackToManagement() {
    try {
        console.log("Navigating back to Management...");
        
        // Get the main container (same as ViewManagement.js)
        const container = document.getElementById("formContainer") || 
                         document.querySelector(".content-area") || 
                         document.body;
        
        // 1️⃣ Load Management HTML
        console.log("Loading Management HTML...");
        const htmlRes = await fetch("/Frontend/HTML/Management/Management.html");
        if (!htmlRes.ok) throw new Error(`HTTP error! status: ${htmlRes.status}`);
        
        const htmlContent = await htmlRes.text();
        
        // 2️⃣ Clear current content and load new HTML
        container.innerHTML = htmlContent;
        
        // 3️⃣ Remove old Management script if it exists
        const oldScript = document.querySelector('script[src="/Frontend/JAVASCRIPT/Management/Management.js"]');
        if (oldScript) oldScript.remove();
        
        // 4️⃣ Load Management JS
        console.log("Loading Management JS...");
        await loadJSOnce("/Frontend/JAVASCRIPT/Management/Management.js");
        
        // 5️⃣ Initialize Management page
        if (typeof window.initializeManagement === "function") {
            console.log("🚀 Initializing Management page");
            window.initializeManagement();
        } else {
            console.warn("initializeManagement function not found");
            // Try alternative initialization
            setTimeout(() => {
                if (window.initializeManagement) {
                    window.initializeManagement();
                }
            }, 500);
        }
        
    } catch (error) {
        console.error("Error loading Management page:", error);
        
        // Fallback: Simple redirect
        alert("Navigation error. Redirecting...");
        window.location.href = '/Frontend/HTML/Management/Management.html';
    }
}

// Helper function to load JS once (same as ViewManagement.js)
function loadJSOnce(src) {
    return new Promise((resolve, reject) => {
        // Check if script is already loaded
        if (document.querySelector(`script[src="${src}"]`)) {
            console.log(`Script ${src} already loaded`);
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => {
            console.log(`✅ Script loaded: ${src}`);
            resolve();
        };
        script.onerror = (err) => {
            console.error(`❌ Failed to load script: ${src}`, err);
            reject(err);
        };
        document.head.appendChild(script);
    });
}

// Show error
function showError(message) {
    alert("Error: " + message);
}

console.log("✅ UpdateManagement.js loaded successfully");

// Make functions available globally
window.initializeUpdatePage = initializeUpdatePage;