
export function openModal({
    title = "Please confirm",
    message = "",
    onConfirm
} = {}) {

    const backdrop = document.createElement("div");

    backdrop.className = "modal-backdrop";

    backdrop.innerHTML = `

        <section
            class="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >

            <h2 id="modal-title"></h2>

            <p class="modal-message"></p>

            <div class="modal__actions">

                <button
                    class="btn btn-outline"
                    type="button"
                    data-cancel
                >
                    Cancel
                </button>

                <button
                    class="btn btn-primary"
                    type="button"
                    data-confirm
                >
                    Confirm
                </button>

            </div>

        </section>

    `;

    backdrop.querySelector("#modal-title").textContent = title;

    backdrop.querySelector(".modal-message").textContent = message;

    function closeModal() {
        backdrop.remove();
    }

    backdrop
        .querySelector("[data-cancel]")
        .addEventListener("click", closeModal);

    backdrop
        .querySelector("[data-confirm]")
        .addEventListener("click", function () {

            if (onConfirm) {
                onConfirm();
            }

            closeModal();

        });

    backdrop.addEventListener("click", function (event) {

        if (event.target === backdrop) {
            closeModal();
        }

    });

    document.body.append(backdrop);

}
