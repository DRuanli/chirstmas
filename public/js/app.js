// ===== Global State =====
let userData = {
    name: '',
    roomPhoto: null,
    roomAnalysis: '',
    treeStyle: '',
    budget: '',
    categories: [],
    additionalPhotos: []
};

let currentStep = 1;
const totalSteps = 8;

let roomStream = null;
let additionalStream = null;

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    createSnowflakes();
    updateProgress();
});

// ===== Snow Animation =====
function createSnowflakes() {
    const snowContainer = document.getElementById('snowContainer');
    const snowflakeCount = 50;

    for (let i = 0; i < snowflakeCount; i++) {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');
        snowflake.textContent = '❄';
        snowflake.style.left = Math.random() * 100 + '%';
        snowflake.style.animationDuration = Math.random() * 3 + 2 + 's';
        snowflake.style.animationDelay = Math.random() * 5 + 's';
        snowflake.style.fontSize = Math.random() * 10 + 10 + 'px';
        snowContainer.appendChild(snowflake);
    }
}

// ===== Progress Bar =====
function updateProgress() {
    const progress = (currentStep / totalSteps) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

// ===== Navigation =====
function nextStep(step) {
    // Validation for each step
    if (step === 1) {
        const name = document.getElementById('userName').value.trim();
        if (!name) {
            alert('Please enter your name to continue.');
            return;
        }
        userData.name = name;
        document.getElementById('greetingText').textContent =
            `Great to meet you, ${name}! Let's see your space.`;
    }

    if (step === 3) {
        if (!userData.roomAnalysis) {
            alert('Please wait for the room analysis to complete.');
            return;
        }
    }

    if (step === 4) {
        const selectedStyle = document.querySelector('input[name="treeStyle"]:checked');
        if (!selectedStyle) {
            alert('Please select a tree style.');
            return;
        }
        userData.treeStyle = selectedStyle.value;
    }

    if (step === 5) {
        const selectedBudget = document.querySelector('input[name="budget"]:checked');
        if (!selectedBudget) {
            alert('Please select a budget range.');
            return;
        }
        userData.budget = selectedBudget.value;
    }

    if (step === 6) {
        const selectedCategories = document.querySelectorAll('input[name="categories"]:checked');
        if (selectedCategories.length === 0) {
            alert('Please select at least one category.');
            return;
        }
        userData.categories = Array.from(selectedCategories).map(cb => cb.value);
    }

    // Move to next step
    document.getElementById('step' + step).classList.remove('active');
    currentStep = step + 1;
    document.getElementById('step' + currentStep).classList.add('active');
    updateProgress();
    window.scrollTo(0, 0);
}

function prevStep(step) {
    // Stop camera streams if active
    stopAllCameras();

    document.getElementById('step' + step).classList.remove('active');
    currentStep = step - 1;
    document.getElementById('step' + currentStep).classList.add('active');
    updateProgress();
    window.scrollTo(0, 0);
}

// ===== Camera Functions =====
async function startCamera(type) {
    try {
        const constraints = {
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'environment'
            }
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        if (type === 'room') {
            roomStream = stream;
            const video = document.getElementById('roomVideo');
            video.srcObject = stream;
            video.style.display = 'block';

            document.getElementById('startRoomCamera').style.display = 'none';
            document.getElementById('captureRoom').style.display = 'inline-block';
        } else if (type === 'additional') {
            additionalStream = stream;
            const video = document.getElementById('additionalVideo');
            video.srcObject = stream;
            video.style.display = 'block';

            document.getElementById('startAdditionalCamera').style.display = 'none';
            document.getElementById('captureAdditional').style.display = 'inline-block';
        }
    } catch (error) {
        console.error('Error accessing camera:', error);
        alert('Unable to access camera. Please make sure you have granted camera permissions.');
    }
}

function capturePhoto(type) {
    if (type === 'room') {
        const video = document.getElementById('roomVideo');
        const canvas = document.getElementById('roomCanvas');
        const preview = document.getElementById('roomPreview');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);

        const photoData = canvas.toDataURL('image/jpeg', 0.8);
        userData.roomPhoto = photoData;

        preview.src = photoData;
        preview.style.display = 'block';
        video.style.display = 'none';

        stopCamera(roomStream);
        roomStream = null;

        document.getElementById('captureRoom').style.display = 'none';
        document.getElementById('retakeRoom').style.display = 'inline-block';
        document.getElementById('analyzeRoom').style.display = 'inline-block';
    } else if (type === 'additional') {
        const video = document.getElementById('additionalVideo');
        const canvas = document.getElementById('additionalCanvas');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);

        const photoData = canvas.toDataURL('image/jpeg', 0.8);
        userData.additionalPhotos.push(photoData);

        addPhotoToGallery(photoData);

        video.style.display = 'none';
        stopCamera(additionalStream);
        additionalStream = null;

        document.getElementById('startAdditionalCamera').style.display = 'inline-block';
        document.getElementById('captureAdditional').style.display = 'none';
    }
}

function retakePhoto(type) {
    if (type === 'room') {
        userData.roomPhoto = null;
        userData.roomAnalysis = '';

        document.getElementById('roomPreview').style.display = 'none';
        document.getElementById('retakeRoom').style.display = 'none';
        document.getElementById('analyzeRoom').style.display = 'none';
        document.getElementById('startRoomCamera').style.display = 'inline-block';
    }
}

function stopCamera(stream) {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
}

function stopAllCameras() {
    stopCamera(roomStream);
    stopCamera(additionalStream);
    roomStream = null;
    additionalStream = null;
}

function addPhotoToGallery(photoData) {
    const gallery = document.getElementById('photoGallery');
    const photoIndex = userData.additionalPhotos.length - 1;

    const photoItem = document.createElement('div');
    photoItem.classList.add('photo-item');
    photoItem.innerHTML = `
        <img src="${photoData}" alt="Additional photo ${photoIndex + 1}">
        <button class="remove-photo" onclick="removePhoto(${photoIndex})">×</button>
    `;

    gallery.appendChild(photoItem);
}

function removePhoto(index) {
    userData.additionalPhotos.splice(index, 1);

    // Rebuild gallery
    const gallery = document.getElementById('photoGallery');
    gallery.innerHTML = '';
    userData.additionalPhotos.forEach((photo, i) => {
        addPhotoToGallery(photo);
    });
}

// ===== API Functions =====
async function analyzeRoomPhoto() {
    if (!userData.roomPhoto) {
        alert('Please capture a photo first.');
        return;
    }

    // Move to analysis step
    document.getElementById('step2').classList.remove('active');
    currentStep = 3;
    document.getElementById('step3').classList.add('active');
    updateProgress();
    window.scrollTo(0, 0);

    try {
        const response = await fetch('/api/analyze-room', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                image: userData.roomPhoto
            })
        });

        if (!response.ok) {
            throw new Error('Failed to analyze room');
        }

        const data = await response.json();
        userData.roomAnalysis = data.analysis;

        displayRoomAnalysis(data.analysis);
    } catch (error) {
        console.error('Error analyzing room:', error);
        document.getElementById('roomAnalysis').innerHTML = `
            <p style="color: var(--christmas-red);">
                ⚠️ Unable to analyze the photo. Please make sure the server is running and try again.
            </p>
            <p>In the meantime, you can continue with the wishlist builder.</p>
        `;
        userData.roomAnalysis = 'Analysis unavailable';
    }
}

function displayRoomAnalysis(analysis) {
    const analysisBox = document.getElementById('roomAnalysis');
    analysisBox.innerHTML = `
        <h3>🏠 Space Analysis Complete!</h3>
        <p>${analysis}</p>
    `;
}

async function generateWishlist() {
    // Move to wishlist step
    document.getElementById('step7').classList.remove('active');
    currentStep = 8;
    document.getElementById('step8').classList.add('active');
    updateProgress();
    window.scrollTo(0, 0);

    try {
        const response = await fetch('/api/generate-wishlist', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            throw new Error('Failed to generate wishlist');
        }

        const data = await response.json();
        displayWishlist(data.wishlist);
    } catch (error) {
        console.error('Error generating wishlist:', error);
        document.getElementById('wishlistContent').innerHTML = `
            <div class="analysis-box" style="border-left-color: var(--christmas-red);">
                <h3>⚠️ Unable to Generate Wishlist</h3>
                <p>There was an error generating your wishlist. Please make sure the server is running and has a valid API key.</p>
                <p>Error: ${error.message}</p>
            </div>
        `;
    }
}

function displayWishlist(wishlist) {
    const content = document.getElementById('wishlistContent');

    let html = `
        <div class="wishlist-summary">
            <h3>🎄 ${userData.name}'s Christmas Wishlist</h3>
            <p><strong>Tree Style:</strong> ${formatStyleName(userData.treeStyle)}</p>
            <p><strong>Budget:</strong> ${formatBudget(userData.budget)}</p>
            <p><strong>Room Notes:</strong> ${userData.roomAnalysis}</p>
        </div>
    `;

    // Group items by category
    const itemsByCategory = {};
    wishlist.forEach(item => {
        if (!itemsByCategory[item.category]) {
            itemsByCategory[item.category] = [];
        }
        itemsByCategory[item.category].push(item);
    });

    // Display each category
    for (const [category, items] of Object.entries(itemsByCategory)) {
        html += `
            <div class="category-section">
                <div class="category-header">
                    <h3>${getCategoryIcon(category)} ${formatCategoryName(category)}</h3>
                </div>
                <div class="wishlist-items">
        `;

        items.forEach(item => {
            html += `
                <div class="wishlist-item">
                    <h4>${item.name}</h4>
                    <div class="price">${item.price}</div>
                    <div class="description">${item.description}</div>
                    <div class="match-reason">✨ ${item.matchReason}</div>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;
    }

    content.innerHTML = html;
}

// ===== Helper Functions =====
function formatStyleName(style) {
    const names = {
        'traditional': 'Traditional',
        'minimalist': 'Minimalist',
        'nordic': 'Nordic',
        'luxury': 'Luxury',
        'fantasy': 'Fantasy',
        'colorful': 'Colorful'
    };
    return names[style] || style;
}

function formatBudget(budget) {
    const budgets = {
        'under-100': 'Under $100',
        '100-300': '$100 - $300',
        '300-600': '$300 - $600',
        '600-plus': '$600+'
    };
    return budgets[budget] || budget;
}

function formatCategoryName(category) {
    return category.charAt(0).toUpperCase() + category.slice(1);
}

function getCategoryIcon(category) {
    const icons = {
        'decorations': '🎨',
        'lights': '💡',
        'ornaments': '🎀',
        'gifts': '🎁',
        'tech': '📱',
        'books': '📚',
        'fashion': '👗',
        'experiences': '🎭',
        'handmade': '✂️'
    };
    return icons[category] || '🎁';
}

function printWishlist() {
    window.print();
}

function startOver() {
    if (confirm('Are you sure you want to start over? This will clear all your current selections.')) {
        // Reset data
        userData = {
            name: '',
            roomPhoto: null,
            roomAnalysis: '',
            treeStyle: '',
            budget: '',
            categories: [],
            additionalPhotos: []
        };

        // Reset form inputs
        document.getElementById('userName').value = '';
        document.querySelectorAll('input[type="radio"]').forEach(input => input.checked = false);
        document.querySelectorAll('input[type="checkbox"]').forEach(input => input.checked = false);

        // Reset camera views
        document.getElementById('roomPreview').style.display = 'none';
        document.getElementById('roomVideo').style.display = 'none';
        document.getElementById('startRoomCamera').style.display = 'inline-block';
        document.getElementById('captureRoom').style.display = 'none';
        document.getElementById('retakeRoom').style.display = 'none';
        document.getElementById('analyzeRoom').style.display = 'none';

        document.getElementById('photoGallery').innerHTML = '';

        // Stop all cameras
        stopAllCameras();

        // Go back to step 1
        document.getElementById('step' + currentStep).classList.remove('active');
        currentStep = 1;
        document.getElementById('step1').classList.add('active');
        updateProgress();
        window.scrollTo(0, 0);
    }
}
