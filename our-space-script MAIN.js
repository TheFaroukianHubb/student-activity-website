/* OUR SPACE: interactive photo gallery with the imported collection. */
/* Imported photo collection. The original filenames are retained. */
const galleryPhotos = window.galleryPhotos;

const galleryGrid = document.querySelector("#gallery-grid");
const galleryEmpty = document.querySelector("#gallery-empty");
const galleryFilters = document.querySelectorAll(".gallery-filter");
const photoViewer = document.querySelector("#photo-viewer");
const viewerImage = document.querySelector("#viewer-image");
const viewerArt = document.querySelector("#viewer-art");
const viewerCounter = document.querySelector("#viewer-counter");
const viewerCategory = document.querySelector("#viewer-category");
const viewerTitle = document.querySelector("#viewer-title");
const viewerCaption = document.querySelector("#viewer-caption");
const viewerClose = document.querySelector("#viewer-close");
const viewerPrevious = document.querySelector("#viewer-prev");
const viewerNext = document.querySelector("#viewer-next");
const viewerZoomIn = document.querySelector("#viewer-zoom-in");
const viewerZoomOut = document.querySelector("#viewer-zoom-out");

let viewerZoom = 1;

function applyViewerZoom() {
    viewerImage.style.transform =
        `translate(${imageOffsetX}px, ${imageOffsetY}px) scale(${viewerZoom})`;

    viewerImage.style.cursor = viewerZoom > 1 ? "grab" : "default";

    if (viewerZoomOut) viewerZoomOut.disabled = viewerZoom <= 1;
if (viewerZoomIn) viewerZoomIn.disabled = viewerZoom >= 3;
}

function changeViewerZoom(amount) {
    viewerZoom = Math.min(3, Math.max(1, viewerZoom + amount));
    applyViewerZoom();
}

let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let imageOffsetX = 0;
let imageOffsetY = 0;

function updateImagePosition() {
    viewerImage.style.transform =
        `translate(${imageOffsetX}px, ${imageOffsetY}px) scale(${viewerZoom})`;
}

viewerImage.addEventListener("pointerdown", event => {
    if (viewerZoom <= 1) return;

    isDragging = true;
    dragStartX = event.clientX - imageOffsetX;
    dragStartY = event.clientY - imageOffsetY;

    viewerImage.classList.add("is-dragging");
    viewerImage.setPointerCapture(event.pointerId);
});

viewerImage.addEventListener("pointermove", event => {
    if (!isDragging) return;

    imageOffsetX = event.clientX - dragStartX;
    imageOffsetY = event.clientY - dragStartY;

    updateImagePosition();
});

function stopDragging() {
    isDragging = false;
    viewerImage.classList.remove("is-dragging");
}

viewerImage.addEventListener("pointerup", stopDragging);
viewerImage.addEventListener("pointercancel", stopDragging);
let activeFilter = "all";
let visiblePhotos = [];
let activePhotoIndex = 0;
let lastFocusedElement = null;

function createArtwork(photo, large = false) {
	const artwork = document.createElement("div");
	artwork.className = `gallery-art ${photo.artClass}${large ? " gallery-art-large" : ""}`;

	const top = document.createElement("span");
	top.textContent = photo.artTop;
	if (photo.artClass === "gallery-art-three") top.className = "gallery-big";
	if (photo.artClass === "gallery-art-two") top.className = "gallery-art-message";

	const main = document.createElement("p");
	main.textContent = photo.artMain;
	if (photo.artClass === "gallery-art-two") main.className = "gallery-star";

	artwork.append(top, main);
	return artwork;
}

function createGalleryCard(photo, index) {
	const card = document.createElement("article");
	card.className = `gallery-card${photo.tall ? " gallery-tall" : ""}`;

	const openButton = document.createElement("button");
	openButton.className = "gallery-open";
	openButton.type = "button";
	openButton.setAttribute("aria-label", `Open gallery item: ${photo.title}`);
	openButton.addEventListener("click", () => openPhoto(index));

	if (photo.src) {
		const image = document.createElement("img");
		image.className = "gallery-photo";
		image.src = photo.src;
		image.alt = photo.title;
		image.loading = "lazy";
		image.addEventListener("error", () => image.replaceWith(createArtwork(photo)), { once: true });
		openButton.append(image);
	} else {
		openButton.append(createArtwork(photo));
	}

	const caption = document.createElement("div");
	caption.className = "gallery-caption";
	const label = document.createElement("span");
	label.textContent = `${String(index + 1).padStart(2, "0")} / ${photo.title.toUpperCase()}`;
	caption.append(label);
	card.append(openButton, caption);
	return card;
}

function renderGallery() {
	if (!galleryGrid) return;
	visiblePhotos = galleryPhotos.filter(photo => activeFilter === "all" || photo.category === activeFilter);
	galleryGrid.replaceChildren();
	visiblePhotos.forEach((photo, index) => galleryGrid.append(createGalleryCard(photo, index)));
	if (galleryEmpty) galleryEmpty.hidden = visiblePhotos.length !== 0;
}

function updateViewer() {
	const photo = visiblePhotos[activePhotoIndex];
	if (!photo) return;
viewerZoom = 1;
imageOffsetX = 0;
imageOffsetY = 0;
	viewerCounter.textContent = `${String(activePhotoIndex + 1).padStart(2, "0")} / ${String(visiblePhotos.length).padStart(2, "0")}`;
	viewerCategory.textContent = photo.categoryLabel.toUpperCase();
	viewerTitle.textContent = photo.title;
	viewerCaption.textContent = "";
viewerCaption.hidden = true;

	if (photo.src) {
		viewerImage.hidden = false;
		viewerImage.src = photo.src;
	viewerImage.alt = photo.title;
		applyViewerZoom();
		viewerArt.hidden = true;
		viewerArt.replaceChildren();
		viewerImage.onerror = () => {
			viewerImage.hidden = true;
			viewerZoomIn.disabled = true;
viewerZoomOut.disabled = true;
			viewerImage.removeAttribute("src");
			viewerArt.hidden = false;
			viewerArt.replaceChildren(createArtwork(photo, true));
		};
	} else {
		viewerImage.hidden = true;
		viewerZoomIn.disabled = true;
viewerZoomOut.disabled = true;
		viewerImage.removeAttribute("src");
		viewerArt.hidden = false;
		viewerArt.replaceChildren(createArtwork(photo, true));
	}

	const onlyOne = visiblePhotos.length < 2;
	viewerPrevious.disabled = onlyOne;
	viewerNext.disabled = onlyOne;
}

function openPhoto(index) {
	if (!photoViewer || !visiblePhotos[index]) return;
	activePhotoIndex = index;
	lastFocusedElement = document.activeElement;
	updateViewer();
	if (typeof photoViewer.showModal === "function") photoViewer.showModal();
	else photoViewer.setAttribute("open", "");
	viewerClose.focus();
}

function closePhotoViewer() {
	if (!photoViewer) return;
	if (typeof photoViewer.close === "function" && photoViewer.open) photoViewer.close();
	else photoViewer.removeAttribute("open");
	if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
}

function moveViewer(direction) {
	if (!visiblePhotos.length) return;
	activePhotoIndex = (activePhotoIndex + direction + visiblePhotos.length) % visiblePhotos.length;
	updateViewer();
}

galleryFilters.forEach(button => {
	button.addEventListener("click", () => {
		activeFilter = button.dataset.filter || "all";
		galleryFilters.forEach(filterButton => {
			const active = filterButton === button;
			filterButton.classList.toggle("is-active", active);
			filterButton.setAttribute("aria-pressed", String(active));
		});
		renderGallery();
	});
});

viewerClose?.addEventListener("click", closePhotoViewer);
viewerPrevious?.addEventListener("click", () => moveViewer(-1));
viewerNext?.addEventListener("click", () => moveViewer(1));
viewerZoomIn?.addEventListener("click", () => changeViewerZoom(0.25));
viewerZoomOut?.addEventListener("click", () => changeViewerZoom(-0.25));
photoViewer?.addEventListener("click", event => {
	if (event.target === photoViewer) closePhotoViewer();
});
document.addEventListener("keydown", event => {
	if (!photoViewer?.open) return;
	if (event.key === "ArrowLeft") moveViewer(-1);
	if (event.key === "ArrowRight") moveViewer(1);
});
renderGallery();

// Merchandise is marked as pending in the HTML. Ordering is intentionally disabled until launch.

/* Back to Top button */
const backToTop = document.createElement("button");
backToTop.textContent = "\u2191";
backToTop.className = "back-to-top";
backToTop.setAttribute("aria-label", "Back to top");
backToTop.type = "button";
document.body.appendChild(backToTop);

window.addEventListener("scroll", () => {
    backToTop.classList.toggle("visible", window.scrollY > 400);
});

backToTop.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


// Payment integration preview: deliberately simulated; it never initiates a payment or sends notifications.
const simulatePaymentButton = document.querySelector("#simulate-payment");
const testAmountInput = document.querySelector("#payment-test-amount");
const paymentTestStatus = document.querySelector("#payment-test-status");
const paymentNotificationPreview = document.querySelector("#payment-notification-preview");
const paymentNotificationMessage = document.querySelector("#payment-notification-message");

simulatePaymentButton?.addEventListener("click", () => {
    const amount = Number(testAmountInput?.value);
    if (!Number.isFinite(amount) || amount <= 0) {
        paymentTestStatus.textContent = "Enter a valid amount greater than zero.";
        paymentNotificationPreview.hidden = true;
        return;
    }

    const reference = `DEMO-${Date.now().toString().slice(-8)}`;
    paymentTestStatus.textContent = "Demo event: payment marked as verified by the test simulator.";
    paymentNotificationMessage.textContent = `TEST PAYMENT VERIFIED Â· EGP ${amount.toFixed(2)} Â· Reference ${reference}. This is a simulated event, not a real bank confirmation.`;
    paymentNotificationPreview.hidden = false;
});
// Committee member carousels
document.querySelectorAll(".member-carousel").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const cards = Array.from(track.children);
    const prev = carousel.querySelector(".carousel-prev");
    const next = carousel.querySelector(".carousel-next");

    let index = 0;
    let timer;
    let paused = false;

    function visibleCards() {
        if (window.innerWidth <= 520) return 1;
        if (window.innerWidth <= 800) return 2;
        return 4;
    }

    function updateCarousel() {
        const gap = parseFloat(getComputedStyle(track).gap) || 0;
        const cardWidth = cards[0].getBoundingClientRect().width;
        const maxIndex = Math.max(0, cards.length - visibleCards());

        index = Math.min(index, maxIndex);

        track.style.transform =
            `translateX(-${index * (cardWidth + gap)}px)`;

            prev.disabled = maxIndex === 0;
            next.disabled = maxIndex === 0;
    }

    function moveNext() {
        const maxIndex = Math.max(0, cards.length - visibleCards());
        index = index >= maxIndex ? 0 : index + 1;
        updateCarousel();
    }

    function movePrev() {
        const maxIndex = Math.max(0, cards.length - visibleCards());
        index = index <= 0 ? maxIndex : index - 1;
        updateCarousel();
    }

    function startTimer() {
        clearInterval(timer);
        if (!paused && cards.length > visibleCards()) {
          timer = setInterval(
    carousel.dataset.carousel === "boys" ? movePrev : moveNext,
    1000
);
        }
    }

    next.addEventListener("click", () => {
        moveNext();
        startTimer();
    });

    prev.addEventListener("click", () => {
        movePrev();
        startTimer();
    });

    carousel.addEventListener("mouseenter", () => {
        paused = true;
        clearInterval(timer);
    });

    carousel.addEventListener("mouseleave", () => {
        paused = false;
        startTimer();
    });

    carousel.addEventListener("focusin", () => {
        paused = true;
        clearInterval(timer);
    });

    carousel.addEventListener("focusout", () => {
        paused = false;
        startTimer();
    });

    window.addEventListener("resize", () => {
        updateCarousel();
        startTimer();
    });

    updateCarousel();
    startTimer();
});




/* ==========================================
   SUPABASE CONNECTION
   MEMORY WALL + LIVE Q&A
========================================== */

(() => {
    const SUPABASE_URL = "https://xidcxchkwurgnynjundh.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_psm7-hpl1NhYH-ICIPLsDg_3sYGrh0v";

    const headers = {
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        "Content-Type": "application/json"
    };

    const memoryEndpoint = `${SUPABASE_URL}/rest/v1/memory_messages`;
    const questionsEndpoint = `${SUPABASE_URL}/rest/v1/questions`;

    // ======================================
    // MEMORY WALL
    // ======================================

    const memoryForm = document.querySelector("#memory-form");
    const memoryName = document.querySelector("#memory-name");
    const memoryMessage = document.querySelector("#memory-message");
    const memorySubmit = document.querySelector("#memory-submit");
    const memoryStatus = document.querySelector("#memory-form-status");
    const memoryCards = document.querySelector("#memory-cards");

    function showMemoryStatus(message, state = "") {
        if (!memoryStatus) return;
        memoryStatus.textContent = message;
        memoryStatus.dataset.state = state;
    }

    function renderMemories(memories) {
        if (!memoryCards) return;

        memoryCards.replaceChildren();

        if (!memories.length) {
            const empty = document.createElement("p");
            empty.className = "memory-empty";
            empty.textContent = "The wall is waiting for its first approved memories.";
            memoryCards.appendChild(empty);
            return;
        }

        const allowedColors = [
            "yellow", "pink", "blue",
            "green", "lavender", "peach"
        ];

        memories.forEach(memory => {
            const card = document.createElement("article");
            card.className = "memory-card";

            card.dataset.color = allowedColors.includes(memory.color)
                ? memory.color
                : "yellow";

            const rotation = (Math.random() * 7 - 3.5).toFixed(2);
            const offset = (Math.random() * 12 - 6).toFixed(1);

            card.style.setProperty("--note-rotation", `${rotation}deg`);
            card.style.setProperty("--note-offset", `${offset}px`);

            const message = document.createElement("p");
            message.textContent = memory.message;

            const author = document.createElement("p");
            author.className = "memory-card-author";
            author.textContent = `— ${memory.name || "Anonymous"}`;

            card.append(message, author);
            memoryCards.appendChild(card);
        });
    }

    async function loadMemories() {
        if (!memoryCards) return;

        try {
            const response = await fetch(
                `${memoryEndpoint}?select=id,name,message,color,created_at&status=eq.approved&order=created_at.desc`,
                { headers }
            );

            if (!response.ok) throw new Error("Memory loading failed");

            const memories = await response.json();
            renderMemories(memories);

        } catch (error) {
            console.error(error);
            memoryCards.textContent =
                "The Memory Wall couldn't load right now. Please try again later.";
        }
    }

    memoryForm?.addEventListener("submit", async event => {
        event.preventDefault();

        const name = memoryName.value.trim() || "Anonymous";
        const message = memoryMessage.value.trim();

        const selectedColor =
            memoryForm.querySelector('input[name="color"]:checked')?.value || "yellow";

        const allowedColors = [
            "yellow", "pink", "blue",
            "green", "lavender", "peach"
        ];

        const color = allowedColors.includes(selectedColor)
            ? selectedColor
            : "yellow";

        if (!message) {
            showMemoryStatus("Please write a message first.", "error");
            return;
        }

        if (name.length > 40 || message.length > 500) {
            showMemoryStatus(
                "Your name must be 40 characters or fewer, and your message 500 or fewer.",
                "error"
            );
            return;
        }

        memorySubmit.disabled = true;
        memorySubmit.textContent = "Sending...";

        try {
            const response = await fetch(memoryEndpoint, {
                method: "POST",
                headers: {
                    ...headers,
                    "Prefer": "return=minimal"
                },
                body: JSON.stringify({ name, message, color })
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            memoryForm.reset();

            showMemoryStatus(
                "Thank you! Your memory has been sent for review. It will appear after approval.",
                "success"
            );

        } catch (error) {
            console.error(error);
            showMemoryStatus(
                "We couldn't send your memory. Please try again.",
                "error"
            );

        } finally {
            memorySubmit.disabled = false;
            memorySubmit.textContent = "Send your memory";
        }
    });

    loadMemories();


    // ======================================
    // QUESTIONS & ANSWERS
    // ======================================

    const questionForm = document.querySelector("#question-form");
    const questionName = document.querySelector("#question-name");
    const questionText = document.querySelector("#question-text");
    const questionSubmit = document.querySelector("#question-submit");
    const questionStatus = document.querySelector("#question-status");
    const publicQuestionList = document.querySelector("#faq-public-list");

    function showQuestionStatus(message, state = "") {
        if (!questionStatus) return;
        questionStatus.textContent = message;
        questionStatus.dataset.state = state;
    }

    function renderQuestions(questions) {
        if (!publicQuestionList) return;

        publicQuestionList.replaceChildren();

        if (!questions.length) {
            const empty = document.createElement("p");
            empty.className = "faq-empty";
            empty.textContent =
                "No published questions yet. Be the first to ask something!";
            publicQuestionList.appendChild(empty);
            return;
        }

        questions.forEach(item => {
            const card = document.createElement("article");
            card.className = "faq-public-item";

            const question = document.createElement("h4");
            question.textContent = item.question;

            const answerArea = document.createElement("div");
            answerArea.className = "faq-public-answer";

            const answer = document.createElement("p");
            answer.textContent = item.answer || "";

            const author = document.createElement("p");
            author.className = "faq-public-author";
            author.textContent = `Asked by ${item.name || "Anonymous"}`;

            answerArea.append(answer);
            card.append(question, answerArea, author);
            publicQuestionList.appendChild(card);
        });
    }

    async function loadQuestions() {
        if (!publicQuestionList) return;

        try {
            const response = await fetch(
                `${questionsEndpoint}?select=id,name,question,answer,created_at&status=eq.published&order=created_at.desc`,
                { headers }
            );

            if (!response.ok) throw new Error("Question loading failed");

            const questions = await response.json();
            renderQuestions(questions);

        } catch (error) {
            console.error(error);
            publicQuestionList.textContent =
                "Questions couldn't load right now. Please try again later.";
        }
    }

    questionForm?.addEventListener("submit", async event => {
        event.preventDefault();

        const name = questionName.value.trim() || "Anonymous";
        const question = questionText.value.trim();

        if (!question) {
            showQuestionStatus("Please write your question first.", "error");
            return;
        }

        if (name.length > 40 || question.length > 1000) {
            showQuestionStatus("Please check the length of your submission.", "error");
            return;
        }

        questionSubmit.disabled = true;
        questionSubmit.textContent = "Sending...";

        try {
            const response = await fetch(questionsEndpoint, {
                method: "POST",
                headers: {
                    ...headers,
                    "Prefer": "return=minimal"
                },
                body: JSON.stringify({ name, question })
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            questionForm.reset();

            showQuestionStatus(
                "Your question has been sent! The team will review it.",
                "success"
            );

        } catch (error) {
            console.error(error);
            showQuestionStatus(
                "We couldn't send your question. Please try again.",
                "error"
            );

        } finally {
            questionSubmit.disabled = false;
            questionSubmit.textContent = "Submit question";
        }
    });

    loadQuestions();

})();
