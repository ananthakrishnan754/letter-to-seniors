// Logic for the Admin Dashboard (admin.html)
import { getAllSeniors, addSenior, getNotesBySenior } from "./app.js";

const loginOverlay = document.getElementById("login-overlay");
const adminContent = document.getElementById("admin-content");
const passwordInput = document.getElementById("admin-password");
const loginBtn = document.getElementById("login-btn");
const loginError = document.getElementById("login-error");

const seniorsList = document.getElementById("seniors-list");
const seniorsCount = document.getElementById("stats-seniors-count");
const newSeniorName = document.getElementById("new-senior-name");
const addSeniorBtn = document.getElementById("add-senior-btn");

const seniorFilter = document.getElementById("senior-filter");
const messagesContainer = document.getElementById("messages-container");
const exportActions = document.getElementById("export-actions");
const downloadPdfBtn = document.getElementById("download-pdf-btn");
const exportAllBtn = document.getElementById("export-all-btn");

// Simple password for demo purposes
const ADMIN_PASSWORD = "admin123";

/**
 * Handle Admin Login
 */
function setupLogin() {
    if (!loginBtn) return;

    loginBtn.addEventListener("click", () => {
        console.log("Login attempt...");
        const enteredPassword = passwordInput.value.trim().toLowerCase();

        if (enteredPassword === ADMIN_PASSWORD.toLowerCase()) {
            console.log("Access granted.");
            loginOverlay.classList.add("hidden");
            adminContent.classList.remove("hidden");

            initDashboard().catch(err => {
                console.error("Dashboard initialization failed:", err);
            });
        } else {
            console.warn("Access denied.");
            loginError.classList.remove("hidden");
            passwordInput.classList.add("border-error");
        }
    });

    // Support 'Enter' key
    passwordInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") loginBtn.click();
    });
}

// Initialize when ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupLogin);
} else {
    setupLogin();
}

/**
 * Initialize Dashboard Data
 */
async function initDashboard() {
    try {
        await refreshSeniors();
    } catch (error) {
        console.error("Error initializing dashboard:", error);
        throw error;
    }
}

/**
 * Fetch and render seniors
 */
async function refreshSeniors() {
    try {
        const seniors = await getAllSeniors();
        seniorsCount.innerText = seniors.length;

        if (seniors.length === 0) {
            seniorsList.innerHTML = '<p class="col-span-full text-center py-8 opacity-60 italic">No seniors registered yet.</p>';
        } else {
            // Render in grid
            seniorsList.innerHTML = seniors.map(senior => `
                <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/10 group">
                    <div class="flex justify-between items-start mb-4">
                        <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            ${(senior.name || "Senior").charAt(0)}
                        </div>
                    </div>
                    <h4 class="font-headline text-xl mb-1">${senior.name}</h4>
                    <p class="text-[10px] font-bold text-secondary uppercase tracking-widest mt-2">ID: ${senior.id.substring(0, 8)}</p>
                </div>
            `).join("");
        }

        // Populate filter dropdown
        seniorFilter.innerHTML = '<option value="">Select a Senior...</option>' +
            seniors.map(s => `<option value="${s.id}">${s.name}</option>`).join("");
    } catch (error) {
        console.error("Error refreshing seniors:", error);
        seniorsList.innerHTML = `<p class="col-span-full text-center text-error py-8">Error: ${error.message}. <br>Check your Firestore Rules.</p>`;
        throw error;
    }
}

/**
 * Add New Senior
 */
addSeniorBtn.addEventListener("click", async () => {
    const name = newSeniorName.value.trim();
    if (!name) return;

    addSeniorBtn.disabled = true;
    const id = await addSenior(name);
    if (id) {
        newSeniorName.value = "";
        refreshSeniors();
    }
    addSeniorBtn.disabled = false;
});

/**
 * Load Notes for Selected Senior
 */
seniorFilter.addEventListener("change", async () => {
    const seniorId = seniorFilter.value;
    if (!seniorId) {
        messagesContainer.innerHTML = '<p class="text-on-surface-variant italic text-center py-8">Select a senior to view their letters.</p>';
        exportActions.classList.add("hidden");
        return;
    }

    messagesContainer.innerHTML = '<p class="text-center italic animate-pulse">Fetching letters...</p>';
    const notes = await getNotesBySenior(seniorId);

    if (notes.length === 0) {
        messagesContainer.innerHTML = '<p class="text-center py-8">No letters received yet for this senior.</p>';
        exportActions.classList.add("hidden");
        return;
    }

    messagesContainer.innerHTML = notes.map(note => `
        <div class="bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-outline-variant/5">
            <div class="flex justify-between items-start mb-2">
                <span class="text-xs font-bold text-primary italic">From: ${note.sender_name}</span>
                <span class="text-[10px] text-on-surface-variant">${note.created_at && typeof note.created_at.toDate === 'function' ? note.created_at.toDate().toLocaleDateString() : 'Just now'}</span>
            </div>
            <p class="text-sm italic">${note.message}</p>
        </div>
    `).join("");

    exportActions.classList.remove("hidden");
});

/**
 * Generate PDF for a Single Senior
 */
downloadPdfBtn.addEventListener("click", async () => {
    const seniorId = seniorFilter.value;
    const seniorName = seniorFilter.options[seniorFilter.selectedIndex].text;
    const notes = await getNotesBySenior(seniorId);

    generatePDF(seniorName, notes);
});

/**
 * PDF Generation Logic
 */
async function generatePDF(seniorName, notes) {
    if (!window.jspdf) {
        console.error("jsPDF library not loaded");
        alert("Export failed: PDF library not loaded. Please refresh and try again.");
        return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text(`Letters for ${seniorName}`, 20, 20);

    doc.setLineWidth(0.5);
    doc.line(20, 25, 190, 25);

    let y = 40;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    notes.forEach((note, index) => {
        // From Line
        doc.setFont("helvetica", "bold");
        doc.text(`From: ${note.sender_name}`, 20, y);
        y += 7;

        // Message
        doc.setFont("helvetica", "italic");
        const lines = doc.splitTextToSize(note.message, 170);
        doc.text(lines, 20, y);
        y += (lines.length * 6) + 10;

        // Separator
        doc.setDrawColor(200);
        doc.line(20, y - 5, 190, y - 5);

        // Page break if needed
        if (y > 270) {
            doc.addPage();
            y = 20;
        }
    });

    doc.save(`${seniorName.replace(/\s+/g, '_')}_notes.pdf`);
}

/**
 * Export All Seniors
 */
exportAllBtn.addEventListener("click", async () => {
    const seniors = await getAllSeniors();
    for (const senior of seniors) {
        const notes = await getNotesBySenior(senior.id);
        if (notes.length > 0) {
            await generatePDF(senior.name, notes);
            // Small delay to prevent browser issues with multiple downloads
            await new Promise(r => setTimeout(r, 500));
        }
    }
});
