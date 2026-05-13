// Logic for the Note Writing page (write.html)
import { addNote } from "./app.js";

const urlParams = new URLSearchParams(window.location.search);
const seniorId = urlParams.get("senior_id");
const seniorName = urlParams.get("name");

const recipientTitle = document.getElementById("recipient-title");
const salutation = document.getElementById("salutation");
const messageInput = document.getElementById("message-input");
const senderInput = document.getElementById("sender-input");
const anonymousToggle = document.getElementById("anonymous-toggle");
const submitBtn = document.getElementById("submit-btn");
const errorMessage = document.getElementById("error-message");

let isAnonymous = false;

/**
 * Initialize page with URL parameters
 */
function init() {
    if (!seniorId) {
        alert("Please select a senior first.");
        window.location.href = "index.html";
        return;
    }

    if (seniorName) {
        recipientTitle.innerText = `Write your letter to ${seniorName}`;
        salutation.innerText = `Dear ${seniorName},`;
    }
}

/**
 * Toggle anonymous state
 */
anonymousToggle.addEventListener("click", () => {
    isAnonymous = !isAnonymous;
    const thumb = anonymousToggle.querySelector("span");
    if (isAnonymous) {
        anonymousToggle.classList.replace("bg-outline-variant/30", "bg-primary");
        thumb.classList.replace("translate-x-0", "translate-x-5");
    } else {
        anonymousToggle.classList.replace("bg-primary", "bg-outline-variant/30");
        thumb.classList.replace("translate-x-5", "translate-x-0");
    }
});

/**
 * Handle form submission
 */
submitBtn.addEventListener("click", async () => {
    const message = messageInput.value.trim();
    const sender = senderInput.value.trim() || "A Friend";

    if (!message) {
        errorMessage.classList.remove("hidden");
        return;
    }

    errorMessage.classList.add("hidden");
    submitBtn.disabled = true;
    submitBtn.innerText = "Sealing...";

    try {
        await addNote({
            senior_id: seniorId,
            message: message,
            sender_name: isAnonymous ? "Anonymous" : sender,
            is_anonymous: isAnonymous
        });

        // Redirect to success page
        window.location.href = "success.html";
    } catch (error) {
        console.error("Error submitting note:", error);
        alert("Failed to deliver letter. Please try again.");
        submitBtn.disabled = false;
        submitBtn.innerText = "Seal the Letter 💌";
    }
});

init();
