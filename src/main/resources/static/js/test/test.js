const htmlFiles = [
    "test/parallel-connection-test.html",
];

let currentIndex = 0;
let currentPopup = null;
let stopped = false;

function openNextFile() {
    if (stopped) return;

    if (currentIndex >= htmlFiles.length) {
        document.getElementById("status").textContent =
            "All HTML files completed successfully!";
        return;
    }

    const file = htmlFiles[currentIndex];

    document.getElementById("status").textContent =
        `Running: ${file}`;

    currentPopup = window.open(
        file,
        "htmlRunnerPopup",
        "width=1200,height=600"
    );

    if (!currentPopup) {
        stopped = true;
        document.getElementById("status").textContent =
            "Popup blocked by browser.";
    }
}

window.addEventListener("message", function(event) {
    // Accept messages only from the same origin
    if (event.origin !== window.location.origin) return;

    // Accept messages only from the active popup
    if (event.source !== currentPopup || stopped) return;

    if (event.data === "success") {
        currentPopup.close();
        currentPopup = null;

        currentIndex++;
        openNextFile();
    } else if (event.data === "failure") {
        stopped = true;

        document.getElementById("status").textContent =
            `Stopped at: ${htmlFiles[currentIndex]}`;

        // Popup remains open
    }
});

window.addEventListener("load", openNextFile);