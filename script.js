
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

    if (
        !promptInput || !characterCount ||
        !generateButton || !generationMessage ||
        !videoStyle || !videoDuration ||
        !aspectRatio || !projectList || !emptyProjects
    ) {
        console.error("Project X: Required elements are missing.");
        return;
    }

    let projects = [];
    let isSaving = false;
    let draftTimer = null;

    // LOAD PROJECTS

    function loadProjects() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) return [];

            const data = JSON.parse(stored);

            if (!Array.isArray(data)) return [];

            return data.filter(function (project) {
                return project &&
                    typeof project.id === "string" &&
                    typeof project.prompt === "string";
            });

        } catch (error) {
            console.error("Loading error:", error);
            return [];
        }
    }

    projects = loadProjects();

    // SAVE PROJECTS

    function saveProjects() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(projects)
            );
            return true;

        } catch (error) {
            console.error("Saving error:", error);
            generationMessage.textContent =
                "Saving failed. Check browser storage.";
            return false;
        }
    }

    // CHARACTER COUNTER

    function updateCharacterCount() {
        characterCount.textContent =
            promptInput.value.length + " / 1000";
    }

    // CREATE PROJECT

    function createProject(prompt) {
        return {
            id: Date.now().toString() + "-" +
                Math.random().toString(36).slice(2, 9),

            prompt: prompt,
            style: videoStyle.value,
            duration: videoDuration.value,
            aspectRatio: aspectRatio.value,
            createdAt: new Date().toISOString(),
            status: "Draft"
        };
    }

    // AUTOMATIC DRAFT SAVING

    function saveDraft() {

        const prompt = promptInput.value.trim();

        if (!prompt) return;

        if (prompt.length < 10) return;

        const existingDraft = projects.find(function (project) {
            return project.status === "Draft" &&
                project.isAutomaticDraft === true;
        });

        if (existingDraft) {

            const oldPrompt = existingDraft.prompt;
            const oldStyle = existingDraft.style;
            const oldDuration = existingDraft.duration;
            const oldRatio = existingDraft.aspectRatio;

            existingDraft.prompt = prompt;
            existingDraft.style = videoStyle.value;
            existingDraft.duration = videoDuration.value;
            existingDraft.aspectRatio = aspectRatio.value;

            if (!saveProjects()) {
                existingDraft.prompt = oldPrompt;
                existingDraft.style = oldStyle;
                existingDraft.duration = oldDuration;
                existingDraft.aspectRatio = oldRatio;
                return;
            }

        } else {

            const draft = createProject(prompt);
            draft.isAutomaticDraft = true;

            projects.unshift(draft);

            if (!saveProjects()) {
                projects.shift();
                return;
            }
        }

        renderProjects();

        generationMessage.textContent =
            "Draft saved automatically.";
    }

    promptInput.addEventListener("input", function () {

        updateCharacterCount();

        clearTimeout(draftTimer);

        draftTimer = setTimeout(saveDraft, 700);

    });

    updateCharacterCount();

    // RENDER PROJECTS

    function renderProjects() {

        projectList.replaceChildren();

        emptyProjects.hidden = projects.length > 0;

        projects.forEach(function (project) {

            const card = document.createElement("article");
            card.className = "project-card";

            const title = document.createElement("h3");

            title.textContent =
                project.prompt.slice(0, 45) +
                (project.prompt.length > 45 ? "..." : "");

            const description = document.createElement("p");
            description.textContent = project.prompt;

            const meta = document.createElement("div");
            meta.className = "project-meta";

            meta.textContent =
                (project.style || "Default") + " | " +
                (project.duration || "N/A") + " seconds | " +
                (project.aspectRatio || "N/A");

            const status = document.createElement("p");
            status.textContent = "Status: " +
                (project.status || "Draft");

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

            card.append(
                title,
                description,
                meta,
                status,
                deleteButton
            );

            projectList.appendChild(card);

        });
    }

    // GENERATE / SAVE PROJECT

    generateButton.addEventListener("click", function () {

        if (isSaving) return;

        const prompt = promptInput.value.trim();

        if (!prompt) {
            generationMessage.textContent =
                "Please enter a video description.";
            promptInput.focus();
            return;
        }

        if (prompt.length < 10 || prompt.length > 1000) {
            generationMessage.textContent =
                "Your prompt must contain 10 to 1000 characters.";
            promptInput.focus();
            return;
        }

        isSaving = true;
        generateButton.disabled = true;

        clearTimeout(draftTimer);

        const automaticDraft = projects.find(function (project) {
            return project.status === "Draft" &&
                project.isAutomaticDraft === true &&
                project.prompt === prompt;
        });

        if (automaticDraft) {

            automaticDraft.isAutomaticDraft = false;

        } else {

            const project = createProject(prompt);
            projects.unshift(project);
        }

        if (saveProjects()) {

            renderProjects();

            generationMessage.textContent =
                "Project saved successfully. AI video generation is not connected yet.";

            console.log("Project saved successfully.");

        } else {

            if (automaticDraft) {
                automaticDraft.isAutomaticDraft = true;
            } else {
                projects.shift();
            }
        }

        isSaving = false;
        generateButton.disabled = false;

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

    console.log("Project X AI initialized successfully.");

});
