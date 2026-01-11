// ------------------------------
// Existing Functions
// ------------------------------

// Navigate to a page (currently alert)
function goToPage(pageName) {
    alert(`This button will navigate to: ${pageName}`);
    // Later, replace alert with actual navigation:
    // window.location.href = pageName;
}

// Occupy a parking slot
function occupySlot(slotNumber, type) {
    const slots = JSON.parse(localStorage.getItem('occupiedSlots')) || {};

    // Prevent double occupancy
    if(slots[slotNumber] && slots[slotNumber].occupied) return;

    const entryTime = new Date().getTime();

    slots[slotNumber] = {
        occupied: true,
        carType: type, // 'subscriber' or 'normal'
        entryTime: entryTime,
        isSolar: slotNumber >= 19, // solar slots are 19 & 20
        energyCharged: 0 // kWh
    };

    localStorage.setItem('occupiedSlots', JSON.stringify(slots));
}

// Free a parking slot
function freeSlot(slotNumber) {
    const slots = JSON.parse(localStorage.getItem('occupiedSlots')) || {};

    if(slots[slotNumber]) {
        slots[slotNumber].occupied = false;
        // calculate energy one last time
        if(slots[slotNumber].isSolar) {
            const now = new Date().getTime();
            const minutes = (now - slots[slotNumber].entryTime) / 60000;
            const rate = 0.5; // kWh per minute
            slots[slotNumber].energyCharged = (minutes * rate).toFixed(2);
        }
    }

    localStorage.setItem('occupiedSlots', JSON.stringify(slots));
}

// Update solar energy for occupied solar slots (call every few seconds)
function updateSolarEnergy() {
    const slots = JSON.parse(localStorage.getItem('occupiedSlots')) || {};

    for(let i = 19; i <= 20; i++) {
        const slot = slots[i];
        if(slot && slot.occupied && slot.isSolar) {
            const now = new Date().getTime();
            const minutes = (now - slot.entryTime) / 60000;
            const rate = 0.5; // kWh per minute
            slot.energyCharged = (minutes * rate).toFixed(2);
        }
    }

    localStorage.setItem('occupiedSlots', JSON.stringify(slots));
}

// Call this every 5 seconds
setInterval(updateSolarEnergy, 5000);

// Automatically highlight the current page in the nav
function updateActiveLink() {
    const navLinks = document.querySelectorAll('header nav a');
    const currentPage = window.location.pathname.split("/").pop() || "index.html"; // default to index.html if empty

    navLinks.forEach(link => {
        if(link.getAttribute('href') === currentPage){
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Call this on page load
updateActiveLink();

// ------------------------------
// Animated Page Switch for Nav Links
// ------------------------------

// Get elements
const mainContent = document.querySelector('.main-content');
const sideLeft = document.querySelector('.side.left');
const sideRight = document.querySelector('.side.right');
const navLinksAnimated = document.querySelectorAll('header nav a');

navLinksAnimated.forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault(); // prevent immediate page reload
        const targetPage = link.getAttribute('href');

        // Don't do anything if already on this page
        if (window.location.pathname.endsWith(targetPage)) return;

        // Animate fade out
        if(mainContent) mainContent.classList.add('fade-out');
        if(sideLeft) sideLeft.style.opacity = 0;
        if(sideRight) sideRight.style.opacity = 0;

        // Wait for transition (match CSS 0.5s)
        setTimeout(() => {
            // Navigate to new page
            window.location.href = targetPage;
        }, 500); 
    });
});
