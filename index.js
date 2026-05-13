// Logic for the Envelope selection page (index.html)
import { getAllSeniors } from "./app.js";

const seniorsGrid = document.getElementById("seniors-grid");
const loadingIndicator = document.getElementById("loading");
const viewMoreBtn = document.getElementById("view-more-btn");

let allSeniors = [];
let displayedCount = 0;
const BATCH_SIZE = 6;

/**
 * Renders a single senior envelope
 * @param {Object} senior - { id, name }
 */
function createEnvelope(senior, index) {
    const rotation = (index % 4 === 0) ? "-1.2deg" : (index % 4 === 1) ? "2deg" : (index % 4 === 2) ? "-0.8deg" : "1.5deg";

    return `
        <button onclick="window.location.href='write.html?senior_id=${senior.id}&name=${encodeURIComponent(senior.name)}'" 
                class="group relative w-full aspect-[4/3] transition-all duration-300 transform hover:-translate-y-2 active:scale-[0.98]"
                style="transform: rotate(${rotation})">
            <div class="envelope-shadow">
                <img alt="Realistic Envelope" class="w-full h-full object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAjASw9lBjQx7MAxIMd-rrkxy1ItpbBL5rFhnkDV7WA8HL2f2TyPOu6_oiq0Bc806koVMSmyAblbeW0JXjzFESfNrUIBl6qYcD60u0BXAu8ttAPGwhYa2yv7Mr2vT1kYiv8Qr4CUUUodLbAHNtEN2t6CvDnHs6jFdJJIU67v1Xuz2VMZq_978TfIWXHXNdIXXPdAITqQcdujAA7zKu6UsUHShgb9w0ND34rXYrS2HbtByfd4nIHLnjAzAqr9R5ltLzqwH5bB3mwpcg"/>
            </div>
            <!-- Content Overlay -->
            <div class="absolute inset-0 flex flex-col items-center justify-center pb-8 handwritten-text">
                <span class="font-signature text-5xl text-[#3d2e28] mb-2">For ${senior.name}</span>
            </div>
            <!-- Selection Highlight -->
            <div class="absolute -bottom-2 right-8 bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                <span class="material-symbols-outlined">edit_note</span>
            </div>
        </button>
    `;
}

function displayNextBatch() {
    const nextBatch = allSeniors.slice(displayedCount, displayedCount + BATCH_SIZE);
    if (nextBatch.length === 0) return;

    const html = nextBatch.map((senior, index) => createEnvelope(senior, displayedCount + index)).join("");

    if (displayedCount === 0) {
        seniorsGrid.innerHTML = html;
    } else {
        seniorsGrid.insertAdjacentHTML('beforeend', html);
    }

    displayedCount += nextBatch.length;

    // Hide button if no more
    if (displayedCount >= allSeniors.length) {
        viewMoreBtn.classList.add("hidden");
    } else {
        viewMoreBtn.classList.remove("hidden");
    }
}

async function init() {
    console.log("Initializing Index page...");
    try {
        allSeniors = await getAllSeniors();
        if (loadingIndicator) loadingIndicator.remove();

        if (allSeniors.length === 0) {
            seniorsGrid.innerHTML = `<p class="text-on-surface-variant italic">No seniors registered yet. Please check back later.</p>`;
            viewMoreBtn.classList.add("hidden");
            return;
        }

        displayNextBatch();

        viewMoreBtn.addEventListener("click", () => {
            console.log("View More clicked");
            displayNextBatch();
        });

    } catch (error) {
        console.error("Failed to initialize index:", error);
        if (loadingIndicator) loadingIndicator.innerText = "Error loading. Check console.";
    }
}

// Start initialization
init();
