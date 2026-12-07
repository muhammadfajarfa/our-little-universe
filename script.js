

// =====================================
// HOME - DAYS TOGETHER COUNTER
// =====================================

const startDate = new Date(2022, 7, 3);
const today = new Date();

today.setHours(0, 0, 0, 0);

const difference = today - startDate;
const totalDays = Math.floor(
    difference / (1000 * 60 * 60 * 24)
);

const daysCount = document.getElementById("days-count");

if (daysCount) {
    daysCount.textContent = totalDays;
}


// =====================================
// HOME - TODAY'S LITTLE REMINDER
// =====================================

const reminders = [
    "Aku harap kamu selalu bahagia dimanapun .",
    "Kamu masih jadi tempat aku pulang dan bersandar satu satunya .",
    "Hai, Perempuan cantik nan Lucu",
    "Di masa lalu, masa kini, dan masa depan kamu selalu jadi orangnya",
    "Hai pudding coklatku"
];

const randomReminder = Math.floor(
    Math.random() * reminders.length
);

const dailyReminder = document.getElementById("daily-reminder");

if (dailyReminder) {
    dailyReminder.textContent = reminders[randomReminder];
}


// =====================================
// OUR MEMORIES - SUPABASE
// =====================================

const memoryGrid = document.getElementById("memory-grid");

if (memoryGrid) {

    // GALLERY SETTINGS
    const photosPerPage = 20;
    let currentPage = 1;
    let memories = [];

    // GALLERY ELEMENTS
    const galleryCount = document.getElementById("gallery-count");
    const galleryPage = document.getElementById("gallery-page");
    const prevButton = document.getElementById("prev-page");
    const nextButton = document.getElementById("next-page");
    const pageNumbers = document.getElementById("page-numbers");

   
// ADMIN ELEMENTS
const adminUpload = document.getElementById("admin-upload");
const uploadForm = document.getElementById("memory-upload-form");
const uploadMessage = document.getElementById("upload-message");


    // MODAL ELEMENTS
    const memoryModal = document.getElementById("memory-modal");
    const modalClose = document.getElementById("modal-close");
    const modalImage = document.getElementById("modal-image");
    const modalPlaceholder = document.querySelector(
        ".modal-image-wrapper .photo-placeholder"
    );

    // EDIT MEMORY ELEMENTS
const editMemoryButton = document.getElementById("edit-memory-button");
const deleteMemoryButton = document.getElementById("delete-memory-button");

const editMemoryModal = document.getElementById("edit-memory-modal");
const editModalClose = document.getElementById("edit-modal-close");
const editMemoryForm = document.getElementById("edit-memory-form");
const editMessage = document.getElementById("edit-message");

const editTitle = document.getElementById("edit-memory-title");
const editDate = document.getElementById("edit-memory-date");
const editDescription = document.getElementById("edit-memory-description");
const editImage = document.getElementById("edit-memory-image");

// MEMORY BEING EDITED
let selectedMemory = null;

    // FORMAT DATE
    function formatMemoryDate(date) {
        return new Date(date + "T00:00:00").toLocaleDateString(
            "en-GB",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }

    // LOAD MEMORIES FROM SUPABASE
    async function loadMemories() {

        memoryGrid.innerHTML = "<p>Loading memories...</p>";

        const { data, error } = await supabaseClient
            .from("memories")
            .select("*")
            .order("memory_date", { ascending: false });

        if (error) {
            console.error(error);
            memoryGrid.textContent = "Unable to load memories.";
            return;
        }

        memories = data.map(memory => {

            const { data: imageData } = supabaseClient
                .storage
                .from("memories")
                .getPublicUrl(memory.image_path);

            return {
                ...memory,
                image: imageData.publicUrl,
                date: formatMemoryDate(memory.memory_date)
            };
        });

        currentPage = 1;
        displayMemories();
    }

    // DISPLAY GALLERY
    function displayMemories() {

        const totalPhotos = memories.length;
        const totalPages = Math.max(
            1,
            Math.ceil(totalPhotos / photosPerPage)
        );

        currentPage = Math.min(currentPage, totalPages);

        const startIndex = (currentPage - 1) * photosPerPage;
        const currentMemories = memories.slice(
            startIndex,
            startIndex + photosPerPage
        );

        memoryGrid.innerHTML = "";

        if (totalPhotos === 0) {
            memoryGrid.textContent = "No memories have been added yet ♡";
        }

        currentMemories.forEach(memory => {

            const card = document.createElement("article");
            card.className = "memory-card";
            card.tabIndex = 0;
            card.setAttribute("role", "button");

            const photo = document.createElement("div");
            photo.className = "memory-photo";

            const placeholder = document.createElement("div");
            placeholder.className = "photo-placeholder";
            placeholder.textContent = "Photo coming soon ♡";

            const image = document.createElement("img");
            image.src = memory.image;
            image.alt = memory.title;

            image.onload = () => {
                placeholder.style.display = "none";
            };

            image.onerror = () => {
                image.style.display = "none";
                placeholder.style.display = "flex";
            };

            photo.append(placeholder, image);

            const caption = document.createElement("div");
            caption.className = "memory-caption";

            const title = document.createElement("h3");
            title.textContent = memory.title;

            const date = document.createElement("p");
            date.textContent = memory.date;

            caption.append(title, date);
            card.append(photo, caption);

            card.addEventListener("click", () => {
                openMemory(memory);
            });

            card.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openMemory(memory);
                }
            });

            memoryGrid.appendChild(card);
        });

        if (galleryCount) {
            galleryCount.textContent =
                `Showing ${totalPhotos === 0 ? 0 : startIndex + 1}-${Math.min(
                    startIndex + photosPerPage,
                    totalPhotos
                )} of ${totalPhotos} memories`;
        }

        if (galleryPage) {
            galleryPage.textContent =
                `Page ${currentPage} of ${totalPages}`;
        }

        updatePagination(totalPages);
    }

    // PAGINATION
    function updatePagination(totalPages) {

        if (!prevButton || !nextButton || !pageNumbers) return;

        prevButton.disabled = currentPage === 1;
        nextButton.disabled = currentPage >= totalPages;

        pageNumbers.innerHTML = "";

        for (let page = 1; page <= totalPages; page++) {

            const button = document.createElement("button");
            button.className = "page-number";
            button.textContent = page;

            if (page === currentPage) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                currentPage = page;
                displayMemories();
                scrollToGallery();
            });

            pageNumbers.appendChild(button);
        }
    }

    function scrollToGallery() {
        memoryGrid.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    if (prevButton) {
        prevButton.addEventListener("click", () => {
            if (currentPage > 1) {
                currentPage--;
                displayMemories();
                scrollToGallery();
            }
        });
    }

    if (nextButton) {
        nextButton.addEventListener("click", () => {
            const totalPages = Math.ceil(
                memories.length / photosPerPage
            );

            if (currentPage < totalPages) {
                currentPage++;
                displayMemories();
                scrollToGallery();
            }
        });
    }

    // MEMORY DETAIL MODAL
    function openMemory(memory) {

        selectedMemory = memory;

        document.getElementById("modal-title").textContent =
            memory.title;

        document.getElementById("modal-date").textContent =
            memory.date;

        document.getElementById("modal-description").textContent =
            memory.description || "";

        if (modalImage && modalPlaceholder) {

            modalImage.style.display = "block";
            modalPlaceholder.style.display = "flex";

            modalImage.src = memory.image;
            modalImage.alt = memory.title;

            modalImage.onload = () => {
                modalPlaceholder.style.display = "none";
            };

            modalImage.onerror = () => {
                modalImage.style.display = "none";
                modalPlaceholder.style.display = "flex";
            };
        }

        memoryModal.classList.add("show");
        document.body.style.overflow = "hidden";
    }

    // CLOSE MEMORY DETAIL
    function closeMemory() {
        memoryModal.classList.remove("show");
        document.body.style.overflow = "";
    }

    // OPEN EDIT MEMORY MODAL
    if (editMemoryButton) {
        editMemoryButton.addEventListener("click", () => {

            if (!selectedMemory) return;

            editTitle.value = selectedMemory.title;
            editDate.value = selectedMemory.memory_date;
            editDescription.value = selectedMemory.description || "";
            editImage.value = "";

            editMessage.textContent = "";

            memoryModal.classList.remove("show");
            editMemoryModal.classList.add("show");

            document.body.style.overflow = "hidden";
        });
    }

    // CLOSE EDIT MEMORY MODAL
    if (editModalClose) {
        editModalClose.addEventListener("click", () => {
            editMemoryModal.classList.remove("show");
            document.body.style.overflow = "";
        });
    }

    // CLOSE EDIT MODAL WHEN CLICKING OUTSIDE
    if (editMemoryModal) {
        editMemoryModal.addEventListener("click", event => {
            if (event.target === editMemoryModal) {
                editMemoryModal.classList.remove("show");
                document.body.style.overflow = "";
            }
        });
    }

    // CLOSE MEMORY DETAIL BUTTON
    if (modalClose) {
        modalClose.addEventListener("click", closeMemory);
    }

    // CLOSE MEMORY DETAIL WHEN CLICKING OUTSIDE
    if (memoryModal) {
        memoryModal.addEventListener("click", event => {
            if (event.target === memoryModal) {
                closeMemory();
            }
        });
    }

    // CLOSE MODALS WITH ESCAPE KEY
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMemory();

            if (editMemoryModal) {
                editMemoryModal.classList.remove("show");
                document.body.style.overflow = "";
            }
        }
    });


    // DELETE MEMORY
    if (deleteMemoryButton) {
        deleteMemoryButton.addEventListener("click", async () => {

            if (!selectedMemory) return;

            const confirmDelete = confirm(
                "Are you sure you want to delete this memory?"
            );

            if (!confirmDelete) return;

            deleteMemoryButton.disabled = true;
            deleteMemoryButton.textContent = "Deleting...";

            // DELETE PHOTO FROM STORAGE
            const { error: imageError } = await supabaseClient
                .storage
                .from("memories")
                .remove([selectedMemory.image_path]);

            if (imageError) {
                console.error(imageError);
                alert("Unable to delete photo: " + imageError.message);

                deleteMemoryButton.disabled = false;
                deleteMemoryButton.textContent = "Delete Memory";
                return;
            }

            // DELETE MEMORY DATA
            const { error: databaseError } = await supabaseClient
                .from("memories")
                .delete()
                .eq("id", selectedMemory.id);

            if (databaseError) {
                console.error(databaseError);
                alert("Unable to delete memory: " + databaseError.message);

                deleteMemoryButton.disabled = false;
                deleteMemoryButton.textContent = "Delete Memory";
                return;
            }

            // CLOSE MODAL
            memoryModal.classList.remove("show");
            document.body.style.overflow = "";

            selectedMemory = null;

            deleteMemoryButton.disabled = false;
            deleteMemoryButton.textContent = "Delete Memory";

            // REFRESH GALLERY
            await loadMemories();

            alert("Memory successfully deleted! ♡");
        });
    }


    // SAVE EDITED MEMORY
    if (editMemoryForm) {

        editMemoryForm.addEventListener("submit", async event => {

            event.preventDefault();

            if (!selectedMemory) return;

            editMessage.textContent = "Saving changes...";

            const title = editTitle.value.trim();
            const date = editDate.value;
            const description = editDescription.value.trim();
            const newFile = editImage.files[0];

            if (newFile) {
                if (!newFile.type.startsWith("image/")) {
                    editMessage.textContent = "Please select a valid image.";
                    return;
                }

                if (newFile.size > 5 * 1024 * 1024) {
                    editMessage.textContent = "Photo size must not exceed 5 MB.";
                    return;
                }
            }

            const updateData = {
                title: title,
                memory_date: date,
                description: description
            };

            let newImagePath = null;

            // UPLOAD REPLACEMENT PHOTO
            if (newFile) {

                const extension = newFile.name.split(".").pop().toLowerCase();

                newImagePath =
                    `${selectedMemory.image_path.split("/")[0]}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

                const { error: uploadError } = await supabaseClient
                    .storage
                    .from("memories")
                    .upload(newImagePath, newFile);

                if (uploadError) {
                    console.error(uploadError);
                    editMessage.textContent = "Photo upload failed: " + uploadError.message;
                    return;
                }

                updateData.image_path = newImagePath;
            }

            // UPDATE DATABASE
            const { error: updateError } = await supabaseClient
                .from("memories")
                .update(updateData)
                .eq("id", selectedMemory.id);

            if (updateError) {

                if (newImagePath) {
                    await supabaseClient
                        .storage
                        .from("memories")
                        .remove([newImagePath]);
                }

                console.error(updateError);
                editMessage.textContent = "Unable to update memory: " + updateError.message;
                return;
            }

            // DELETE OLD PHOTO IF REPLACED
            if (newImagePath) {
                const { error: removeError } = await supabaseClient
                    .storage
                    .from("memories")
                    .remove([selectedMemory.image_path]);

                if (removeError) {
                    console.error("Old photo could not be deleted:", removeError);
                }
            }

            editMessage.textContent = "Memory successfully updated! ♡";

            editMemoryForm.reset();

            editMemoryModal.classList.remove("show");
            document.body.style.overflow = "";

            selectedMemory = null;

            await loadMemories();
        });
    }

    // UPLOAD NEW MEMORY
    if (uploadForm) {

        uploadForm.addEventListener("submit", async event => {

            event.preventDefault();

            uploadMessage.textContent = "Uploading memory...";

            const title = document.getElementById("memory-title").value.trim();
            const date = document.getElementById("memory-date").value;
            const description =
                document.getElementById("memory-description").value.trim();

            const file = document.getElementById("memory-image").files[0];

            if (!file) {
                uploadMessage.textContent = "Please select a photo.";
                return;
            }

            if (!file.type.startsWith("image/")) {
                uploadMessage.textContent = "Please select a valid image.";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                uploadMessage.textContent =
                    "Photo size must not exceed 5 MB.";
                return;
            }

            const { data: sessionData } =
                await supabaseClient.auth.getSession();

            const session = sessionData.session;

            if (!session) {
                uploadMessage.textContent = "Please login first.";
                return;
            }

            const extension = file.name.split(".").pop().toLowerCase();

            const imagePath =
                `${session.user.id}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

            // UPLOAD PHOTO
            const { error: imageError } = await supabaseClient
                .storage
                .from("memories")
                .upload(imagePath, file);

            if (imageError) {
                console.error(imageError);
                uploadMessage.textContent =
                    "Photo upload failed: " + imageError.message;
                return;
            }

            // SAVE MEMORY DATA
            const { error: databaseError } = await supabaseClient
                .from("memories")
                .insert({
                    title: title,
                    memory_date: date,
                    description: description,
                    image_path: imagePath
                });

            if (databaseError) {

                await supabaseClient
                    .storage
                    .from("memories")
                    .remove([imagePath]);

                console.error(databaseError);

                uploadMessage.textContent =
                    "Unable to save memory: " + databaseError.message;

                return;
            }

            uploadForm.reset();

            uploadMessage.textContent =
                "Memory successfully uploaded! ♡";

            await loadMemories();
        });
    }

   
// UPDATE ADMIN UPLOAD DISPLAY
function updateAdminUI(session) {
    if (adminUpload) {
        adminUpload.hidden = !session;
    }
}

// CHECK EXISTING SESSION
async function checkAdminSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error);
        return;
    }

    updateAdminUI(data.session);
}

// AUTH SESSION LISTENER
supabaseClient.auth.onAuthStateChange((_event, session) => {
    updateAdminUI(session);
});

// INITIALIZE
checkAdminSession();
loadMemories();

}





// =====================================
// OUR WISHLIST - SUPABASE
// =====================================

const azamWishlist = document.getElementById("azam-wishlist");
const citraWishlist = document.getElementById("citra-wishlist");

if (azamWishlist && citraWishlist) {

    let azamItems = [];
    let citraItems = [];

    // LOAD WISHLIST FROM SUPABASE
    async function loadWishlist() {

        azamWishlist.innerHTML = "<p>Loading...</p>";
        citraWishlist.innerHTML = "<p>Loading...</p>";

        const { data, error } = await supabaseClient
            .from("wishlist_items")
            .select("*")
            .order("item_number", { ascending: true });

        if (error) {
            console.error("Wishlist loading error:", error);

            azamWishlist.textContent = "Unable to load wishlist.";
            citraWishlist.textContent = "Unable to load wishlist.";
            return;
        }

        azamItems = data.filter(item => item.person === "azam");
        citraItems = data.filter(item => item.person === "citra");

        renderWishlist(
            azamWishlist,
            azamItems,
            "azam",
            "azam-completed"
        );

        renderWishlist(
            citraWishlist,
            citraItems,
            "citra",
            "citra-completed"
        );
    }

    // DISPLAY WISHLIST
    function renderWishlist(container, items, person, counterId) {

        container.innerHTML = "";

        items.forEach(item => {

            const wishlistItem = document.createElement("div");
            wishlistItem.className = "wishlist-item";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "wishlist-checkbox";

            checkbox.id = person + "-" + item.item_number;
            checkbox.checked = item.completed;

            const label = document.createElement("label");
            label.htmlFor = checkbox.id;

            const number = String(item.item_number).padStart(2, "0");

            label.textContent = item.title
                ? number + ". " + item.title
                : number + ". Add your wishlist here...";

            // UPDATE CHECKLIST IN SUPABASE
            checkbox.addEventListener("change", async function () {

                const previousValue = item.completed;

                item.completed = checkbox.checked;
                updateCounter(items, counterId);

                checkbox.disabled = true;

                const { error } = await supabaseClient
                    .from("wishlist_items")
                    .update({
                        completed: checkbox.checked
                    })
                    .eq("person", person)
                    .eq("item_number", item.item_number);

                checkbox.disabled = false;

                if (error) {
                    console.error("Wishlist update error:", error);

                    item.completed = previousValue;
                    checkbox.checked = previousValue;

                    updateCounter(items, counterId);

                    alert("Unable to save wishlist. Please try again.");
                }
            });

            wishlistItem.appendChild(checkbox);
            wishlistItem.appendChild(label);

            container.appendChild(wishlistItem);
        });

        updateCounter(items, counterId);
    }

    // UPDATE COMPLETED COUNTER
    function updateCounter(items, counterId) {

        const completed = items.filter(
            item => item.completed
        ).length;

        const counter = document.getElementById(counterId);

        if (counter) {
            counter.textContent = completed;
        }
    }

    // INITIALIZE
    loadWishlist();

}


/* =================================
   OUR LETTERS - SUPABASE
================================= */

const lettersGrid = document.getElementById("letters-grid");

if (lettersGrid) {

    // ELEMENTS
    const letterModal = document.getElementById("letter-modal");
    const letterClose = document.getElementById("letter-close");

    const letterTitle = document.getElementById("letter-title");
    const letterDate = document.getElementById("letter-date");
    const letterBody = document.getElementById("letter-body");

    const addLetterButton = document.getElementById("add-letter-button");
    const formSection = document.getElementById("letter-form-section");
    const formHeading = document.getElementById("letter-form-heading");

    const letterForm = document.getElementById("letter-form");
    const titleInput = document.getElementById("new-letter-title");
    const dateInput = document.getElementById("new-letter-date");
    const descriptionInput = document.getElementById("new-letter-description");
    const contentInput = document.getElementById("new-letter-content");

    const cancelButton = document.getElementById("cancel-letter-button");
    const editButton = document.getElementById("edit-letter-button");
    const deleteButton = document.getElementById("delete-letter-button");
    const formMessage = document.getElementById("letter-form-message");

    let currentLetter = null;
    let editingLetterId = null;


    // LOAD LETTERS
    async function loadLetters() {

        lettersGrid.innerHTML = "<p>Loading letters...</p>";

        const { data, error } = await supabaseClient
            .from("letters")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            lettersGrid.textContent = "Failed to load letters.";
            console.error(error);
            return;
        }

        lettersGrid.innerHTML = "";

        if (data.length === 0) {
            lettersGrid.textContent = "No letters yet. Write your first letter ♡";
            return;
        }

        data.forEach(letter => {

            const card = document.createElement("div");
            card.classList.add("letter-card");
            card.setAttribute("tabindex", "0");
            card.setAttribute("role", "button");

            const title = document.createElement("h2");
            title.textContent = letter.title;

            const description = document.createElement("p");
            description.classList.add("card-description");
            description.textContent = letter.description || "";

            const date = document.createElement("p");
            date.classList.add("card-date");
            date.textContent = formatLetterDate(letter.letter_date);

            card.append(title, description, date);

            function openLetter() {
                currentLetter = letter;

                letterTitle.textContent = letter.title;
                letterDate.textContent = formatLetterDate(letter.letter_date);
                letterBody.textContent = letter.content;

                letterModal.classList.add("active");
            }

            card.addEventListener("click", openLetter);

            card.addEventListener("keydown", function(event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openLetter();
                }
            });

            lettersGrid.appendChild(card);
        });
    }


    // FORMAT DATE
    function formatLetterDate(date) {

        if (!date) return "";

        const dateParts = date.split("-");

        return new Date(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1,
            Number(dateParts[2])
        ).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }


    // OPEN ADD LETTER FORM
    addLetterButton.addEventListener("click", function() {

        editingLetterId = null;

        letterForm.reset();

        formHeading.textContent = "Write a New Letter";
        document.getElementById("save-letter-button").textContent = "Save Letter";

        formMessage.textContent = "";
        formSection.hidden = false;

        formSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });


    // CANCEL FORM
    cancelButton.addEventListener("click", function() {

        formSection.hidden = true;
        letterForm.reset();
        editingLetterId = null;
        formMessage.textContent = "";
    });


    // SAVE LETTER
    letterForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const letterData = {
            title: titleInput.value.trim(),
            letter_date: dateInput.value,
            description: descriptionInput.value.trim(),
            content: contentInput.value.trim()
        };

        if (!letterData.title || !letterData.letter_date || !letterData.content) {
            formMessage.textContent = "Please complete the required fields.";
            return;
        }

        const saveButton = document.getElementById("save-letter-button");

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        let result;

        if (editingLetterId) {

            result = await supabaseClient
                .from("letters")
                .update(letterData)
                .eq("id", editingLetterId);

        } else {

            result = await supabaseClient
                .from("letters")
                .insert([letterData]);
        }

        if (result.error) {

            formMessage.textContent = "Failed to save letter.";
            console.error(result.error);

        } else {

            formMessage.textContent = "Letter saved successfully ♡";

            letterForm.reset();
            formSection.hidden = true;
            editingLetterId = null;

            await loadLetters();
        }

        saveButton.disabled = false;
        saveButton.textContent = "Save Letter";
    });


    // EDIT LETTER
    editButton.addEventListener("click", function() {

        if (!currentLetter) return;

        editingLetterId = currentLetter.id;

        titleInput.value = currentLetter.title;
        dateInput.value = currentLetter.letter_date;
        descriptionInput.value = currentLetter.description || "";
        contentInput.value = currentLetter.content;

        formHeading.textContent = "Edit Your Letter";
        document.getElementById("save-letter-button").textContent = "Update Letter";

        formMessage.textContent = "";

        letterModal.classList.remove("active");
        formSection.hidden = false;

        formSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });


    // DELETE LETTER
    deleteButton.addEventListener("click", async function() {

        if (!currentLetter) return;

        const confirmation = confirm(
            "Are you sure you want to delete this letter?"
        );

        if (!confirmation) return;

        const { error } = await supabaseClient
            .from("letters")
            .delete()
            .eq("id", currentLetter.id);

        if (error) {
            alert("Failed to delete letter.");
            console.error(error);
            return;
        }

        letterModal.classList.remove("active");
        currentLetter = null;

        await loadLetters();
    });


    // CLOSE MODAL
    letterClose.addEventListener("click", function() {
        letterModal.classList.remove("active");
    });

    letterModal.addEventListener("click", function(event) {
        if (event.target === letterModal) {
            letterModal.classList.remove("active");
        }
    });

    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            letterModal.classList.remove("active");
        }
    });


    // INITIAL LOAD
    loadLetters();

}
