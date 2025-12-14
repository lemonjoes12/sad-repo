async function initializeViewCapstone(id) {
    if (!id) { 
        alert("No capstone ID!"); 
        return; 
    }

    try {
        const response = await axios.get(`http://192.168.100.4:8080/api/capstone/view-capstone/${id}`);
        const data = response.data;

        // Update basic info
        document.getElementById("title").textContent = data.title;
        document.getElementById("year").textContent = data.year;
        document.getElementById("abstract").textContent = data.abstractDescription;
        document.getElementById("professor").textContent = data.professor;
        document.getElementById("category").textContent = data.categoryName;

        // Update students list PROPERLY
        const studentsContainer = document.getElementById("students");
        if (data.student && data.student.length > 0) {
            studentsContainer.innerHTML = '';
            data.student.forEach(student => {
                const studentItem = document.createElement("div");
                studentItem.className = 'student-item';
                studentItem.innerHTML = `
                    <i class="fas fa-user-graduate"></i>
                    <div class="student-name">${student.name}</div>
                    <span style="font-size: 12px; color: rgba(255,255,255,0.7)">${student.courseSection}</span>
                `;
                studentsContainer.appendChild(studentItem);
            });
        } else {
            studentsContainer.innerHTML = '<span class="no-data">No students listed</span>';
        }

        // Update pictures PROPERLY
        const picturesDiv = document.getElementById("pictures");
        picturesDiv.innerHTML = "";
        
        if (data.pictureUrl && data.pictureUrl.length > 0) {
            data.pictureUrl.forEach((url, index) => {
                const pictureItem = document.createElement("div");
                pictureItem.className = 'picture-item';
                pictureItem.innerHTML = `
                    <div class="picture-image-container">
                        <img src="${url}" 
                             alt="Project Image ${index + 1}" 
                             class="preview-image"
                             loading="lazy">
                    </div>
                    <div class="picture-caption">Image ${index + 1}</div>
                `;
                picturesDiv.appendChild(pictureItem);
            });
        } else {
            picturesDiv.innerHTML = `
                <div class="empty-media">
                    <i class="fas fa-image"></i>
                    <p>No pictures available</p>
                </div>
            `;
        }

        // Update soft copies PROPERLY
        const softcopiesDiv = document.getElementById("softcopies");
        softcopiesDiv.innerHTML = "";
        
        if (data.softcopyUrl && data.softcopyUrl.length > 0) {
            data.softcopyUrl.forEach((url, index) => {
                const a = document.createElement("a");
                a.href = url;
                a.target = "_blank";
                a.className = 'doc-item';
                a.innerHTML = `
                    <i class="fas fa-download"></i>
                    <span>Document ${index + 1}</span>
                `;
                softcopiesDiv.appendChild(a);
            });
        } else {
            softcopiesDiv.innerHTML = `
                <div class="empty-media">
                    <i class="fas fa-file"></i>
                    <p>No documents available</p>
                </div>
            `;
        }

        // Initialize image modal functionality
        initializeImageModal();

        // Bind back button
        const backBtn = document.getElementById("backBtn");
        if (backBtn) {
            backBtn.onclick = async () => {
                const container = document.getElementById("formContainer");

                // 1️⃣ Load Management HTML
                const htmlRes = await fetch("/Frontend/HTML/Management/Management.html");
                container.innerHTML = await htmlRes.text();

                // 2️⃣ Remove old script if it exists
                const oldScript = document.querySelector('script[src="/Frontend/JAVASCRIPT/Management/Management.js"]');
                if (oldScript) oldScript.remove();

                // 3️⃣ Load Management JS again
                await loadJSOnce("/Frontend/JAVASCRIPT/Management/Management.js");

                // 4️⃣ Initialize Management page
                if (typeof window.initializeManagement === "function") {
                    console.log("🚀 Initializing Management from Back Button");
                    window.initializeManagement();
                }
            };
        }

    } catch (error) {
        console.error("Error loading capstone:", error);
        alert("Failed to load capstone data!");
    }
}

// Image Modal Functionality
function initializeImageModal() {
    const pictures = document.querySelectorAll('.picture-item');
    let currentIndex = 0;
    let allImages = [];

    // Collect all images
    pictures.forEach((item, index) => {
        const img = item.querySelector('.preview-image');
        allImages.push({
            src: img.src,
            alt: img.alt,
            index: index
        });

        // Add click event
        item.addEventListener('click', () => {
            currentIndex = index;
            showImageModal(currentIndex);
        });
    });

    function showImageModal(index) {
        if (!allImages.length) return;
        
        // Create modal if doesn't exist
        let modal = document.getElementById('imageModal');
        if (!modal) {
            modal = createImageModal();
        }
        
        // Update modal content
        const modalImg = document.getElementById('modalImage');
        const modalTitle = document.getElementById('modalTitle');
        const modalCounter = document.getElementById('modalCounter');
        
        modalImg.src = allImages[index].src;
        modalImg.alt = allImages[index].alt;
        modalTitle.textContent = allImages[index].alt;
        modalCounter.textContent = `${index + 1} / ${allImages.length}`;
        
        // Update navigation buttons
        document.getElementById('prevBtn').disabled = index === 0;
        document.getElementById('nextBtn').disabled = index === allImages.length - 1;
        
        // Show modal
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    // Navigation functions
    window.prevImage = function() {
        if (currentIndex > 0) {
            currentIndex--;
            showImageModal(currentIndex);
        }
    };

    window.nextImage = function() {
        if (currentIndex < allImages.length - 1) {
            currentIndex++;
            showImageModal(currentIndex);
        }
    };

    window.closeImageModal = function() {
        const modal = document.getElementById('imageModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    };
}

