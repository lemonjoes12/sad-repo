// GLOBAL VARIABLES
let allProjects = [];
let debounceTimer;
let deleteId = null;
let currentUpdateId = null; // Added for update tracking

// MAIN INITIALIZATION FUNCTION
function initializeManagement() {
    console.log("🚀 Management initialized!");
    fetchCapstoneProjects();  // Load data automatically

    // 1. Load saved filters FIRST
    loadSavedFilters();
    
    // 2. Setup auto-save for filters
    setupFilterAutoSave();
    
    // 3. Fetch projects
    fetchCapstoneProjects();
}

// MAIN DATA FETCHING FUNCTION
async function fetchCapstoneProjects() {
    try {
        const response = await axios.get("http://localhost:8080/api/capstone/all");
        console.log("API Response:", response.data);

        // Check if API has category and status
        if (response.data.length > 0) {
            const firstItem = response.data[0];
            console.log("First item structure:", Object.keys(firstItem));
            console.log("Has categoryName?", 'categoryName' in firstItem);
            console.log("Has status?", 'status' in firstItem);
        }

        // Process projects - add category and status if missing
      // In fetchCapstoneProjects(), update the processing:
allProjects = response.data.map(item => {
    // Normalize status: convert underscores to hyphens
    let status = item.status ? item.status.toLowerCase() : 'pending';
    
    // Standardize format
    status = status.replace(/_/g, '-'); // Convert "for_defense" to "for-defense"
    
    // Map to standard statuses
    const statusMap = {
        'pending': 'pending',
        'approved': 'approved',
        'for-defense': 'for-defense',
        'for_defense': 'for-defense', // Handle underscore format
        'for defense': 'for-defense', // Handle space format
        'rejected': 'rejected'
    };
    
    return {
        id: item.id,
        title: item.title,
        year: item.year,
        status: statusMap[status] || 'pending', // Use mapped status
        fullData: item
    };
});

        console.log("Processed Projects:", allProjects);
        
        // Load projects and setup filtering
        loadProjects(allProjects);
        populateDropdowns();
        setupEventListeners();

    } catch (error) {
        console.error("❌ Error fetching Capstone data:", error);
        loadProjects([]);
    }
}

// HELPER FUNCTIONS
function generateCategory(title, index) {
    const titleLower = title.toLowerCase();
    
    // Detect category from title
    if (titleLower.includes('game')) return 'game-development';
    if (titleLower.includes('web')) return 'web-application';
    if (titleLower.includes('app') || titleLower.includes('application')) return 'application-development';
    if (titleLower.includes('mobile')) return 'mobile-development';
    if (titleLower.includes('iot') || titleLower.includes('sensor')) return 'iot';
    if (titleLower.includes('ai') || titleLower.includes('artificial')) return 'artificial-intelligence';
    if (titleLower.includes('data')) return 'data-science';
    if (titleLower.includes('cyber') || titleLower.includes('security')) return 'cybersecurity';
    
    // Default categories based on index
    const defaultCategories = [
        'application-development',
        'web-application',
        'game-development',
        'iot',
    ];
    
    return defaultCategories[index % defaultCategories.length];
}

function generateStatus(index) {
    const statuses = ['pending', 'approved', 'for_defense', 'rejected'];
    return statuses[index % statuses.length];
}

// FILTERING FUNCTION
function applyFilters() {
    const searchTerm = document.getElementById('searchtitle').value.toLowerCase();
    const statusFilter = document.getElementById('status').value; // Remove .toLowerCase()
    
    console.log("Applying filters:", { 
        searchTerm, 
        statusFilter,
        totalProjects: allProjects.length 
    });
    
    const filtered = allProjects.filter(project => {
        const matchesTitle = project.title.toLowerCase().includes(searchTerm);
        
        // Handle status comparison with normalization
        let projectStatus = project.status;
        let filterStatus = statusFilter;
        
        // If no filter selected, show all
        if (!filterStatus) return matchesTitle;
        
        // Compare normalized statuses
        return matchesTitle && projectStatus === filterStatus;
    });
    
    console.log(`Filtered: ${filtered.length} projects found`);
    loadProjects(filtered);
}
// POPULATE DROPDOWNS
function populateDropdowns() {
    const statusSelect = document.getElementById('status');
    
    // STANDARD STATUSES
    const standardStatuses = ['pending', 'approved', 'for-defense', 'rejected'];
    
    // Clear and add statuses only
    statusSelect.innerHTML = '<option value="">All Status</option>';
    standardStatuses.forEach(status => {
        const option = document.createElement('option');
        option.value = status;
        option.textContent = formatStatusName(status);
        statusSelect.appendChild(option);
    });
    
    console.log("Dropdowns populated (status only)");
}
function formatCategoryName(category) {
    return category
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function formatStatusName(status) {
    const statusMap = {
        'pending': 'Pending',
        'approved': 'Approved',
        'for-defense': 'For Defense',
        'rejected': 'Rejected'
    };
    return statusMap[status] || status.charAt(0).toUpperCase() + status.slice(1);
}

// SETUP EVENT LISTENERS
function setupEventListeners() {
    const searchInput = document.getElementById('searchtitle');
    const statusSelect = document.getElementById('status');
    
    // Clear previous timeouts
    clearTimeout(debounceTimer);
    
    // Search with debounce
    searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(applyFilters, 300);
    });
    
    // Filter on status change only
    statusSelect.addEventListener('change', applyFilters);
    
    console.log("Event listeners setup (category removed)");
}
// LOAD PROJECTS TO TABLE
function loadProjects(projects) {
    const tableBody = document.getElementById('projectsTable');
    const emptyState = document.getElementById('emptyState');

    // Remove existing rows
    const existingRows = tableBody.querySelectorAll('tr[data-id]');
    existingRows.forEach(row => row.remove());

    if (projects.length === 0) {
        emptyState.style.display = 'table-row';
        emptyState.innerHTML = `
            <td colspan="3">
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>No projects found</p>
                </div>
            </td>
        `;
        return;
    }

    emptyState.style.display = 'none';

    projects.forEach(project => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', project.id);
        row.style.cursor = "pointer";

        // CLICK TO VIEW
        row.addEventListener("click", () => {
            console.log("Viewing project:", project.id);
            openDynamicPage(project.id);
        });

        // TITLE CELL (with status badge)
        const titleCell = document.createElement('td');
        
        const titleContainer = document.createElement('div');
        titleContainer.style.display = 'flex';
        titleContainer.style.alignItems = 'center';
        titleContainer.style.gap = '10px';
        titleContainer.style.justifyContent = 'space-between';
        
        const titleText = document.createElement('span');
        titleText.textContent = project.title;
        titleText.style.flex = '1';
        
        // STATUS BADGE
        const statusBadge = document.createElement('span');
        statusBadge.className = 'status-badge';
        statusBadge.textContent = project.status.toUpperCase();
        statusBadge.style.padding = '4px 10px';
        statusBadge.style.borderRadius = '12px';
        statusBadge.style.fontSize = '11px';
        statusBadge.style.fontWeight = '600';
        
        // Set status color
        // In loadProjects(), update the switch statement:
switch(project.status) { // Remove .toLowerCase() since we already normalized
    case 'approved': 
        statusBadge.style.background = '#0a9716ff'; 
        statusBadge.textContent = 'APPROVED';
        break;
    case 'pending': 
        statusBadge.style.background = '#f39c12'; 
        statusBadge.textContent = 'PENDING';
        break;
    case 'for-defense': 
        statusBadge.style.background = '#3498db'; 
        statusBadge.textContent = 'FOR DEFENSE';
        break;
    case 'rejected': 
        statusBadge.style.background = '#e74c3c'; 
        statusBadge.textContent = 'REJECTED';
        break;
    default: 
        statusBadge.style.background = '#95a5a6';
        statusBadge.textContent = project.status.toUpperCase();
}
        statusBadge.style.color = 'white';
        
        titleContainer.appendChild(titleText);
        titleContainer.appendChild(statusBadge);
        titleCell.appendChild(titleContainer);
        row.appendChild(titleCell);

        // YEAR CELL
        const yearCell = document.createElement('td');
        const yearBadge = document.createElement('span');
        yearBadge.className = 'year-badge';
        yearBadge.textContent = project.year;
        yearCell.appendChild(yearBadge);
        row.appendChild(yearCell);

        // ACTIONS CELL
        const actionCell = document.createElement('td');
        const actionButtons = document.createElement('div');
        actionButtons.className = 'action-buttons';

        // QR Code Button
        const qrBtn = document.createElement('button');
        qrBtn.className = 'action-btn qr-btn';
        qrBtn.innerHTML = '<i class="fas fa-qrcode"></i> QR Code';
        qrBtn.onclick = (event) => {
            event.stopPropagation();
            handleQRAction(project.id);
        };

        // Update Button
        const updateBtn = document.createElement('button');
        updateBtn.className = 'action-btn update-btn';
        updateBtn.innerHTML = '<i class="fas fa-edit"></i> Update';
        updateBtn.onclick = (event) => {
            event.stopPropagation();
            handleUpdateAction(project.id);
        };

        // Delete Button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Delete';
        deleteBtn.onclick = (event) => {
            event.stopPropagation();
            handleDeleteAction(project.id);
        };

        actionButtons.appendChild(qrBtn);
        actionButtons.appendChild(updateBtn);
        actionButtons.appendChild(deleteBtn);
        actionCell.appendChild(actionButtons);
        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });
}

// ACTION HANDLERS
async function handleQRAction(id) {
    try {
        const res = await axios.get(`http://localhost:8080/api/capstone/qr-management/${id}`);
        const base64 = res.data.qrCodeBase64;

        console.log("QR RESPONSE:", res.data);

        openQRPopup(base64);
        
        document.getElementById("btnSkipQr").onclick = () => {
    const qrModal = document.getElementById("qrModal");
    qrModal.style.display = "none";
    qrModal.setAttribute("aria-hidden", "true");
};
        document.getElementById("btnDownloadQr").onclick = () => {
            const img = document.getElementById("qrImage");
            if (!img.src) return;

            const link = document.createElement("a");
            link.href = img.src;
            link.download = "QR_Code.png";
            link.click();
        };

    } catch (err) {
        console.error("Failed to generate QR:", err);
        alert("Could not generate QR.");
    }
}
function openQRPopup(qrBase64) {
    const img = document.getElementById("qrImage");
    if (!img) return;

    img.src = qrBase64.startsWith("data:image") 
        ? qrBase64 
        : `data:image/png;base64,${qrBase64}`;

    // Show the modal
    const qrModal = document.getElementById("qrModal");
    qrModal.style.display = "flex";
    qrModal.setAttribute("aria-hidden", "false");
}


function handleUpdateAction(id) {
    console.log("Update button clicked for ID:", id);
    
    // Save current filters BEFORE leaving
    saveFilters();
    
    // Store the project ID in localStorage for Update page
    localStorage.setItem('currentUpdateId', id);
    
    // Load UpdateManagement page dynamically
    openDynamicUpdatePage(id);
}
// NEW FUNCTION: Load UpdateManagement page dynamically
async function openDynamicUpdatePage(id) {

    saveFilters();
    const formContainer = document.getElementById('formContainer');
    
    if (!formContainer) {
        console.error("Form container not found");
        return;
    }
    
    try {
        // Show loading state
        formContainer.innerHTML = `
            <div class="loading-update">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading Update Form...</p>
            </div>
        `;

        console.log('🔍 Loading UpdateManagement page for ID:', id);
        
        // Load HTML
        const htmlResponse = await fetch('/Frontend/HTML/UpdateManagement.html');
        if (!htmlResponse.ok) throw new Error(`Failed to load Update HTML: ${htmlResponse.status}`);
        const htmlContent = await htmlResponse.text();
        formContainer.innerHTML = htmlContent;
        console.log('✅ UpdateManagement HTML loaded');

        // Load CSS
        loadUpdateCSS('/Frontend/CSS/UpdateManagement.css');
        
        // Load JS
        await loadUpdateJS('/Frontend/JAVASCRIPT/UpdateManagement.js', id);
        
        console.log('✅ UpdateManagement page fully loaded!');
        
    } catch (error) {
        console.error('❌ Error loading UpdateManagement page:', error);
        formContainer.innerHTML = `
            <div class="error-update">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Unable to load Update Form</h3>
                <p>Please try again later</p>
                <button onclick="openDynamicUpdatePage(${id})" class="retry-btn">
                    <i class="fas fa-redo"></i> Retry
                </button>
            </div>
        `;
    }
}

// Function to load UpdateManagement CSS
function loadUpdateCSS(href) {
    // Check if CSS is already loaded
    const existingCSS = document.querySelector(`link[href="${href}"]`);
    if (existingCSS) return;
    
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.cssScope = 'update-only';
    
    document.head.appendChild(link);
    console.log('✅ Update CSS loaded:', href);
}

// Function to load UpdateManagement JS
function loadUpdateJS(src, projectId) {
    return new Promise((resolve, reject) => {
        // Check if script is already loaded
        const existingScript = document.querySelector(`script[src="${src}"]`);
        if (existingScript) {
            // Remove existing script first to reload fresh
            existingScript.remove();
        }
        
        const script = document.createElement('script');
        script.src = src;
        script.dataset.jsScope = 'update-only';
        
        // Pass project ID to the script
        script.setAttribute('data-project-id', projectId);
        
        script.onload = () => {
            console.log('✅ UpdateManagement JS loaded');
            
            // Initialize the update page with project ID
            if (typeof window.initializeUpdatePage === 'function') {
                window.initializeUpdatePage(projectId);
            }
            
            resolve();
        };
        
        script.onerror = () => {
            console.error('❌ Failed to load UpdateManagement JS');
            reject(new Error('Failed to load JS: ' + src));
        };
        
        document.body.appendChild(script);
    });
}
function handleDeleteAction(id) {
    deleteId = id;
    const project = allProjects.find(p => p.id === id);
    document.getElementById("confirmMessage").textContent =
        `Are you sure you want to delete "${project?.title || id}"?`;
    document.getElementById("confirmModal").style.display = "flex";
}
// Function to fetch data for update (if needed)
async function fetchAndLoadUpdateData(id) {
    try {
        const response = await axios.get(`http://localhost:8080/api/capstone/${id}`);
        console.log("Project data for update:", response.data);
        
        // You can store this in localStorage or sessionStorage to pass to update page
        localStorage.setItem('updateProjectData', JSON.stringify(response.data));
        localStorage.setItem('updateProjectId', id);
        
        // Redirect to update page
        window.location.href = "/Frontend/HTML/UpdateManagement.html";
        
    } catch (error) {
        console.error("Error fetching project data:", error);
        alert("Failed to load project data for update.");
    }
}

function handleDeleteAction(id) {
    deleteId = id;
    const project = allProjects.find(p => p.id === id);
    document.getElementById("confirmMessage").textContent =
        `Are you sure you want to delete "${project?.title || id}"?`;
    document.getElementById("confirmModal").style.display = "flex";
}


// DELETE FUNCTION
async function confirmDelete() {
    closeConfirmModal();

    try {
        await axios.delete(`http://localhost:8080/api/capstone/delete-capstone/${deleteId}`);
        
        // Remove from allProjects array
        allProjects = allProjects.filter(p => p.id !== deleteId);
        
        // Show success message
        document.getElementById("successMessage").textContent =
            `Successfully deleted project`;
        document.getElementById("successModal").style.display = "flex";

        // Remove row with animation
        const row = document.querySelector(`tr[data-id="${deleteId}"]`);
        if (row) {
            row.classList.add("fade-out");
            setTimeout(() => row.remove(), 400);
        }

        // Reapply filters
        setTimeout(applyFilters, 500);

    } catch (err) {
        console.error("❌ Error deleting capstone:", err);
        alert("Failed to delete project");
    }
}

// MODAL CONTROL FUNCTIONS
function closeQRModal() {
    document.getElementById("qrModal").style.display = "none";
}

function closeConfirmModal() {
    document.getElementById("confirmModal").style.display = "none";
}

function closeSuccessModal() {
    document.getElementById("successModal").style.display = "none";
}

// RESET FILTERS FUNCTION (optional)
function resetFilters() {
    document.getElementById('searchtitle').value = '';
    document.getElementById('status').value = '';
    applyFilters();
}

// FUNCTION TO OPEN UPDATE PAGE (if using modal approach)
function openUpdateModal(id) {
    // If you want to use modal instead of page redirect
    currentUpdateId = id;
    
    // Show update modal
    const updateModal = document.getElementById("updateModal");
    if (updateModal) {
        updateModal.style.display = "flex";
        // Load project data into modal
        loadUpdateForm(id);
    } else {
        // Redirect to update page if modal doesn't exist
        handleUpdateAction(id);
    }
}

// FUNCTION TO LOAD DATA INTO UPDATE FORM
async function loadUpdateForm(id) {
    try {
        const response = await axios.get(`http://localhost:8080/api/capstone/${id}`);
        const project = response.data;
        
        // Populate form fields
        document.getElementById("projectTitle").value = project.title || "";
        document.getElementById("year").value = project.year || "";
        document.getElementById("professor").value = project.professor || "";
        document.getElementById("category").value = project.categoryName || "";
        document.getElementById("abstract").value = project.abstract || "";
        
        // Handle students (assuming students is an array)
        const studentsContainer = document.getElementById("studentsContainer");
        studentsContainer.innerHTML = "";
        
        if (project.students && Array.isArray(project.students)) {
            project.students.forEach(student => {
                addStudentField(student.name || "");
            });
        }
        
        // Handle existing pictures (if any)
        displayExistingPictures(project.pictures || []);
        
        // Handle existing documents (if any)
        displayExistingDocuments(project.documents || []);
        
    } catch (error) {
        console.error("Error loading update form:", error);
        alert("Failed to load project data.");
    }
}

// FUNCTION TO DISPLAY EXISTING PICTURES
function displayExistingPictures(pictures) {
    const container = document.getElementById("currentPictures");
    container.innerHTML = "";
    
    pictures.forEach((pic, index) => {
        const fileCard = document.createElement("div");
        fileCard.className = "file-card";
        fileCard.innerHTML = `
            <i class="fas fa-image file-icon"></i>
            <span class="file-name">Picture ${index + 1}</span>
            <button class="remove-file" onclick="removeExistingPicture(${index})">
                <i class="fas fa-times"></i>
            </button>
        `;
        container.appendChild(fileCard);
    });
}

// FUNCTION TO DISPLAY EXISTING DOCUMENTS
function displayExistingDocuments(documents) {
    const container = document.getElementById("currentDocuments");
    container.innerHTML = "";
    
    documents.forEach((doc, index) => {
        const fileCard = document.createElement("div");
        fileCard.className = "file-card";
        fileCard.innerHTML = `
            <i class="fas fa-file-pdf file-icon"></i>
            <span class="file-name">Document ${index + 1}</span>
            <button class="remove-file" onclick="removeExistingDocument(${index})">
                <i class="fas fa-times"></i>
            </button>
        `;
        container.appendChild(fileCard);
    });
}

// FUNCTION TO REMOVE EXISTING PICTURE
function removeExistingPicture(index) {
    // Implement logic to remove picture from server
    console.log("Remove picture at index:", index);
}

// FUNCTION TO REMOVE EXISTING DOCUMENT
function removeExistingDocument(index) {
    // Implement logic to remove document from server
    console.log("Remove document at index:", index);
}

// EXPOSE FUNCTIONS TO GLOBAL SCOPE
window.initializeManagement = initializeManagement;
window.closeQRModal = closeQRModal;
window.closeConfirmModal = closeConfirmModal;
window.confirmDelete = confirmDelete;
window.closeSuccessModal = closeSuccessModal;
window.resetFilters = resetFilters;
window.handleUpdateAction = handleUpdateAction;
window.openUpdateModal = openUpdateModal;

// INITIALIZE
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeManagement);
} else {
    initializeManagement();
}

// ============================================
// FILTER PERSISTENCE FUNCTIONS - ADD THESE
// ============================================

// Save filters to localStorage
function saveFilters() {
    const filters = {
        search: document.getElementById('searchtitle').value,
        status: document.getElementById('status').value,
        timestamp: new Date().getTime()
    };
    localStorage.setItem('managementFilters', JSON.stringify(filters));
    console.log('💾 Filters saved:', filters);
}

// Load saved filters from localStorage
function loadSavedFilters() {
    try {
        const saved = localStorage.getItem('managementFilters');
        if (!saved) return;
        
        const filters = JSON.parse(saved);
        
        // Check if saved filters are recent (within 5 minutes)
        const now = new Date().getTime();
        if (now - filters.timestamp > 5 * 60 * 1000) {
            console.log('Filters expired, clearing');
            localStorage.removeItem('managementFilters');
            return;
        }
        
        // Restore filter values
        document.getElementById('searchtitle').value = filters.search || '';
        document.getElementById('status').value = filters.status || '';
        
        console.log('🔁 Filters restored:', filters);
        
        // Don't remove yet - keep for when returning from Update page
        
    } catch (e) {
        console.log('No saved filters found or error:', e);
    }
}

// Setup filter auto-save
function setupFilterAutoSave() {
    const searchInput = document.getElementById('searchtitle');
    const statusSelect = document.getElementById('status');
    
    // Save on change
    const saveOnChange = () => {
        saveFilters();
        // Don't applyFilters here - it's already called by event listeners
    };
    
    searchInput.addEventListener('input', saveOnChange);
    statusSelect.addEventListener('change', saveOnChange);
    
    // Also save when leaving page (beforeunload)
    window.addEventListener('beforeunload', saveFilters);
}

// Clear saved filters when explicitly resetting
function clearSavedFilters() {
    localStorage.removeItem('managementFilters');
    console.log('🧹 Saved filters cleared');
}

