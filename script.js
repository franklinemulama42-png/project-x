
/* =====================================
   PROJECT X AI STUDIO
   PROJECT MANAGEMENT SYSTEM
===================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const promptInput = document.getElementById("video-prompt");
    const characterCount = document.getElementById("character-count");
    const generateButton = document.getElementById("generate-button");
    const generationMessage = document.getElementById("generation-message");

    const videoStyle = document.getElementById("video-style");
    const videoDuration = document.getElementById("video-duration");
    const aspectRatio = document.getElementById("aspect-ratio");

    const projectList = document.getElementById("project-list");
    const emptyProjects = document.getElementById("empty-projects");

    const STORAGE_KEY = "projectX_savedProjects";

    // CHECK REQUIRED ELEMENTS

    if (
        !promptInput ||
        !characterCount ||
        !generateButton ||
        !generationMessage ||
        !videoStyle ||
        !videoDuration ||
        !aspectRatio ||
        !projectList ||
        !emptyProjects
    ) {
        console.error("Project X: Required elements are missing.");
        return;
    }

    // LOAD PROJECTS

    function loadProjects() {

        try {
            const stored = localStorage.getItem(STORAGE_KEY);

            if (!stored) return [];

            const projects = JSON.parse(stored);

            if (!Array.isArray(projects)) return [];

            return projects.filter(function (project) {
                return (
                    project &&
                    typeof project.id === "string" &&
                    typeof project.prompt === "string" &&
                    typeof project.style === "string" &&
                    typeof project.duration === "string" &&
                    typeof project.aspectRatio === "string"
                );
            });

        } catch (error) {
            console.error("Project X: Could not load projects.", error);
            return [];
        }
    }

    let projects = loadProjects();

    // SAVE PROJECTS

    function saveProjects() {

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(projects)
            );

            return true;

        } catch (error) {
            console.error("Project X: Could not save projects.", error);
            generationMessage.textContent =
                "Unable to save project. Check browser storage.";

            return false;
        }
    }

    // CHARACTER COUNTER

    function updateCharacterCount() {

        characterCount.textContent =
            promptInput.value.length + " / 1000";
    }

    promptInput.addEventListener("input", updateCharacterCount);

    updateCharacterCount();

    // RENDER PROJECTS

    function renderProjects() {

        projectList.replaceChildren();

        emptyProjects.hidden = projects.length > 0;

        projects.forEach(function (project) {

            const card = document.createElement("article");
            card.className = "project-card";

            const title = document.createElement("h3");
            title.textContent = project.prompt.slice(0, 45) +
                (project.prompt.length > 45 ? "..." : "");

            const description = document.createElement("p");
            description.textContent = project.prompt;

            const meta = document.createElement("div");
            meta.className = "project-meta";

            meta.textContent =
                project.style + " | " +
                project.duration + " seconds | " +
                project.aspectRatio;

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "project-delete";
            deleteButton.textContent = "Delete Project";

            deleteButton.addEventListener("click", function () {

                const previousProjects = projects;

                projects = projects.filter(function (item) {
                    return item.id !== project.id;
                });

                if (saveProjects()) {
                    renderProjects();
                    generationMessage.textContent =
                        "Project deleted successfully.";
                } else {
                    projects = previousProjects;
                }
            });

            card.append(title, description, meta, deleteButton);

            projectList.appendChild(card);

        });
    }

    // GENERATE / SAVE PROJECT DRAFT

    generateButton.addEventListener("click", function () {

        const prompt = promptInput.value.trim();

        if (!prompt) {
            generationMessage.textContent =
                "Please enter a video description.";

            promptInput.focus();
            return;
        }

        if (prompt.length < 10) {
            generationMessage.textContent =
                "Please enter at least 10 characters.";

            promptInput.focus();
            return;
        }

        const project = {
            id: Date.now().toString() + "-" +
                Math.random().toString(36).slice(2, 9),

            prompt: prompt,
            style: videoStyle.value,
            duration: videoDuration.value,
            aspectRatio: aspectRatio.value,
            createdAt: new Date().toISOString(),
            status: "Draft"
        };

        projects.unshift(project);

        if (!saveProjects()) {
            projects.shift();
            return;
        }

        renderProjects();

        generationMessage.textContent =
            "Project saved successfully. AI video generation is not connected yet.";

        console.log("Project saved:", project);

    });

    // SIDEBAR NAVIGATION

    const navigationLinks =
        document.querySelectorAll(".navigation .nav-link");

    navigationLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            navigationLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            link.classList.add("active");

        });

    });

    // INITIALIZE

    renderProjects();

    generationMessage.textContent =
        "Your video workspace is ready.";

    console.log("Project X AI Studio initialized successfully.");

});
