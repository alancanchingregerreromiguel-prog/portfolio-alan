const DEFAULT_PROJECTS = {
    matriculas: {
        number: "01",
        title: "Sistema de Matrículas",
        description: "Aplicación desarrollada para gestionar procesos de matriculación y registros.",
        technologies: "Python · Flask · SQLite",
        url: "",
        image: "assets/img/matri.png"
    },
    papeleria: {
        number: "02",
        title: "Sistema de inventario de papeleria",
        description: "Aplicación desarrollada para gestionar la venta de productos relacionados a la papeleria, sistema con pago, QR, listado, stocks, etc.",
        technologies: "Python · Flask · SQLite · JavaScript",
        url: "",
        image: "assets/img/paper.png"
    }
};

const EDITOR_PASSWORD = "alan2026";
const STORAGE_KEY = "alan-portfolio-projects";
let projects = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(DEFAULT_PROJECTS);
const soundEnabled = true;
let audioContext;

const passwordModal = document.querySelector("#password-modal");
const projectModal = document.querySelector("#project-modal");
const editorModal = document.querySelector("#editor-modal");
const passwordForm = document.querySelector("#password-form");
const editorForm = document.querySelector("#project-editor-form");
function playSound(type = "click") {
    if (!soundEnabled) return;

    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") audioContext.resume();

    const tones = {
        click: [420, 0.035, "sine", 0.025],
        open: [360, 0.08, "sine", 0.03],
        success: [523, 0.09, "sine", 0.035]
    };
    const [frequency, duration, wave, volume] = tones[type];
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

document.addEventListener("click", (event) => {
    if (!event.target.closest("a, button, .project")) return;
    playSound("click");
});

function openModal(modal) {
    modal.showModal();
}

function renderProjects() {
    document.querySelectorAll(".project").forEach((card) => {
        const project = projects[card.dataset.projectId];
        card.querySelector('[data-field="title"]').textContent = project.title;
        card.querySelector('[data-field="description"]').textContent = project.description;
        card.querySelector('[data-field="technologies"]').textContent = project.technologies;
        const image = card.querySelector('[data-field="image"]');
        const media = card.querySelector(".project-media");
        image.src = project.image || "";
        media.classList.toggle("is-visible", Boolean(project.image));
    });
}

function showProject(projectId) {
    const project = projects[projectId];
    document.querySelector("#project-modal-number").textContent = `${project.number} / PROYECTO`;
    document.querySelector("#project-modal-title").textContent = project.title;
    document.querySelector("#project-modal-description").textContent = project.description;
    document.querySelector("#project-modal-tech").textContent = project.technologies;

    const demoLink = document.querySelector("#project-demo-link");
    demoLink.href = project.url || "#";
    demoLink.classList.toggle("is-visible", Boolean(project.url));
    const modalImage = document.querySelector("#project-modal-image");
    const modalImageWrap = document.querySelector("#project-modal-image-wrap");
    modalImage.src = project.image || "";
    modalImage.alt = project.image ? `Vista del proyecto ${project.title}` : "";
    modalImageWrap.classList.toggle("is-visible", Boolean(project.image));
    openModal(projectModal);
}

function renderEditorProjectList() {
    const list = document.querySelector("#editor-project-list");
    list.innerHTML = Object.entries(projects).map(([id, project]) => `
        <button class="editor-project-button" type="button" data-edit-project="${id}">
            <span>${project.number}</span>${project.title}<span>Editar ↗</span>
        </button>
    `).join("");
}

function loadProjectForm(projectId) {
    const project = projects[projectId];
    document.querySelector("#editing-project-id").value = projectId;
    document.querySelector("#project-title-input").value = project.title;
    document.querySelector("#project-description-input").value = project.description;
    document.querySelector("#project-technologies-input").value = project.technologies;
    document.querySelector("#project-url-input").value = project.url;
    document.querySelector("#project-image-input").value = "";
    const preview = document.querySelector("#editor-image-preview");
    const previewImage = document.querySelector("#editor-image-preview-image");
    previewImage.src = project.image || "";
    preview.hidden = !project.image;
    document.querySelector("#project-save-status").textContent = "";
    editorForm.hidden = false;
    document.querySelector("#project-title-input").focus();
}

document.querySelector("#editor-toggle").addEventListener("click", () => openModal(passwordModal));

passwordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#editor-password");
    const error = document.querySelector("#password-error");

    if (input.value !== EDITOR_PASSWORD) {
        error.textContent = "Contraseña incorrecta.";
        input.select();
        return;
    }

    passwordForm.reset();
    error.textContent = "";
    passwordModal.close();
    editorForm.hidden = true;
    renderEditorProjectList();
    openModal(editorModal);
});

document.querySelector("#editor-project-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-project]");
    if (button) loadProjectForm(button.dataset.editProject);
});

function resizeProjectImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => reject(new Error("El archivo no es una imagen válida."));
            image.onload = () => {
                const maxWidth = 1200;
                const scale = Math.min(1, maxWidth / image.width);
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/webp", 0.82));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

document.querySelector("#project-image-input").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const status = document.querySelector("#project-save-status");
    status.textContent = "Optimizando imagen…";
    try {
        const image = await resizeProjectImage(file);
        document.querySelector("#editor-image-preview-image").src = image;
        document.querySelector("#editor-image-preview").hidden = false;
        status.textContent = "Imagen lista para guardar.";
    } catch (error) {
        status.textContent = error.message;
        event.target.value = "";
    }
});

editorForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const projectId = document.querySelector("#editing-project-id").value;
    const imageFile = document.querySelector("#project-image-input").files[0];
    const status = document.querySelector("#project-save-status");
    let projectImage = projects[projectId].image || "";

    if (imageFile) {
        status.textContent = "Guardando imagen…";
        try {
            projectImage = await resizeProjectImage(imageFile);
        } catch (error) {
            status.textContent = error.message;
            return;
        }
    }

    projects[projectId] = {
        ...projects[projectId],
        title: document.querySelector("#project-title-input").value.trim(),
        description: document.querySelector("#project-description-input").value.trim(),
        technologies: document.querySelector("#project-technologies-input").value.trim(),
        url: document.querySelector("#project-url-input").value.trim(),
        image: projectImage
    };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (error) {
        status.textContent = "La imagen es demasiado pesada para guardarla aquí.";
        return;
    }
    renderProjects();
    renderEditorProjectList();
    status.textContent = "Cambios guardados.";
    playSound("success");
});

document.querySelector("#delete-project").addEventListener("click", () => {
    const projectId = document.querySelector("#editing-project-id").value;
    if (!projectId) return;

    const confirmed = confirm(`¿Seguro que quieres borrar el proyecto "${projects[projectId].title}"?`);
    if (!confirmed) return;

    delete projects[projectId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));

    // Eliminar la card del DOM
    const card = document.querySelector(`.project[data-project-id="${projectId}"]`);
    if (card) card.remove();

    renderEditorProjectList();
    editorForm.hidden = true;
    playSound("click");
});

document.querySelector("#reset-projects").addEventListener("click", () => {
    projects = structuredClone(DEFAULT_PROJECTS);
    localStorage.removeItem(STORAGE_KEY);
    renderProjects();
    renderEditorProjectList();
    editorForm.hidden = true;
});

document.querySelectorAll(".project").forEach((card) => {
    const openCardProject = () => showProject(card.dataset.projectId);
    card.addEventListener("click", openCardProject);
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openCardProject();
        }
    });
});

document.querySelectorAll(".modal-close").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
});

const cursor = document.querySelector(".cursor-dot");
window.addEventListener("mousemove", (event) => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add("is-visible");
});

window.addEventListener("mousedown", () => {
    cursor.classList.add("is-clicking");
});

window.addEventListener("mouseup", () => {
    cursor.classList.remove("is-clicking");
});

renderProjects();
