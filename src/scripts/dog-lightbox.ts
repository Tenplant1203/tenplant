const dialog = document.querySelector<HTMLDialogElement>("#dog-lightbox");
const lightboxImage = document.querySelector<HTMLImageElement>(
  "#dog-lightbox-image",
);
const prevButton =
  document.querySelector<HTMLButtonElement>("#dog-lightbox-prev");
const nextButton =
  document.querySelector<HTMLButtonElement>("#dog-lightbox-next");

if (dialog && lightboxImage) {
  const triggers = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-dog-image]"),
  );
  let currentIndex = -1;
  let activeRequestId = 0;

  const hideLightboxImage = () => {
    lightboxImage.classList.remove("scale-100", "opacity-100");
    lightboxImage.classList.add("scale-95", "opacity-0");
  };

  const revealLightboxImage = () => {
    lightboxImage.classList.remove("scale-95", "opacity-0");
    lightboxImage.classList.add("scale-100", "opacity-100");
  };

  const showImageAt = async (index: number) => {
    if (triggers.length === 0) {
      return;
    }

    const requestId = ++activeRequestId;
    currentIndex = (index + triggers.length) % triggers.length;
    const button = triggers[currentIndex];
    const nextSrc = button.dataset.fullSrc ?? "";
    const nextAlt = button.dataset.alt ?? "";

    hideLightboxImage();

    const preloader = new Image();
    preloader.src = nextSrc;

    try {
      await preloader.decode();
    } catch {
      if (!preloader.complete) {
        return;
      }
    }

    if (requestId !== activeRequestId || !dialog.open) {
      return;
    }

    lightboxImage.src = nextSrc;
    lightboxImage.alt = nextAlt;
    requestAnimationFrame(revealLightboxImage);
  };

  triggers.forEach((button, index) => {
    button.addEventListener("click", () => {
      if (!dialog.open) {
        dialog.showModal();
      }
      void showImageAt(index);
    });
  });

  prevButton?.addEventListener("click", () => {
    void showImageAt(currentIndex - 1);
  });

  nextButton?.addEventListener("click", () => {
    void showImageAt(currentIndex + 1);
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      void showImageAt(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      void showImageAt(currentIndex + 1);
    }
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener("close", () => {
    activeRequestId++;
    hideLightboxImage();
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
  });
}
