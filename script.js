
/* =====================================
   PROJECT X AI STUDIO
   MAIN JAVASCRIPT
===================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTS
    const promptInput = document.getElementById("video-prompt");
    const characterCount = document.getElementById("character-count");
    const generateButton = document.getElementById("generate-button");
    const generationMessage = document.getElementById("generation-message");

    const videoStyle = document.getElementById("video-style");
    const videoDuration = document.getElementById("video-duration");
    const aspectRatio = document.getElementById("aspect-ratio");

    // CHECK REQUIRED ELEMENTS
    if (
        !promptInput ||
        !characterCount ||
        !generateButton ||
        !generationMessage ||
        !videoStyle ||
        !videoDuration ||
        !aspectRatio
    ) {
        console.error("Project X: Required page elements are missing.");
        return;
    }

    // CHARACTER COUNTER
    function updateCharacterCount() {

        const currentLength = promptInput.value.length;

        characterCount.textContent = currentLength + " / 1000";

    }

    promptInput.addEventListener("input", updateCharacterCount);

    updateCharacterCount();


    // GENERATION BUTTON
    generateButton.addEventListener("click", function () {

        const prompt = promptInput.value.trim();

        // VALIDATE PROMPT
        if (!prompt) {

            generationMessage.textContent =
                "Please enter a video description first.";

            promptInput.focus();

            return;
        }

        if (prompt.length < 10) {

            generationMessage.textContent =
                "Please provide a more detailed description.";

            promptInput.focus();

            return;
        }

        // COLLECT VIDEO SETTINGS
        const videoSettings = {
            prompt: prompt,
            style: videoStyle.value,
            duration: videoDuration.value,
            aspectRatio: aspectRatio.value
        };

        // SHOW CURRENT CONFIGURATION
        generationMessage.textContent =
            "Your video settings are ready. AI generation is not connected yet.";

        console.log("Project X Video Settings:", videoSettings);

    });


    // SIDEBAR NAVIGATION
    const navigationLinks = document.querySelectorAll(".nav-link");

    navigationLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            navigationLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            link.classList.add("active");

        });

    });


    // HERO BUTTON
    const startCreatingButton = document.querySelector(".primary-button");

    if (startCreatingButton) {

        startCreatingButton.addEventListener("click", function () {

            promptInput.focus();

        });

    }


    // INITIAL MESSAGE
    generationMessage.textContent =
        "Your video workspace is ready.";

    console.log("Project X AI Studio initialized successfully.");

});
