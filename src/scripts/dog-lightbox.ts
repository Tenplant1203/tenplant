const dialog = document.querySelector<HTMLDialogElement>("#dog-lightbox");
const lightboxImage = document.querySelector<HTMLImageElement>(
  "#dog-lightbox-image",
);
const prevButton =
  document.querySelector<HTMLButtonElement>("#dog-lightbox-prev");
const nextButton =
  document.querySelector<HTMLButtonElement>("#dog-lightbox-next");

const dogThumbnails = document.querySelectorAll<HTMLImageElement>(
  "[data-dog-image] img",
);

dogThumbnails.forEach((image) => {
  const showImage = () => {
    image.classList.add("translate-y-0", "scale-100", "opacity-100");
  };

  if (image.complete) {
    requestAnimationFrame(showImage);
  } else {
    image.addEventListener("load", showImage, { once: true });
  }
});

if (dialog && lightboxImage) {
  const triggers = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-dog-image]"),
  );
  let currentIndex = -1;

  const showImageAt = (index: number) => {
    if (triggers.length === 0) {
      return;
    }

    currentIndex = (index + triggers.length) % triggers.length;
    const button = triggers[currentIndex];
    const nextSrc = button.dataset.fullSrc ?? "";
    const nextAlt = button.dataset.alt ?? "";

    lightboxImage.classList.remove("scale-100", "opacity-100");
    lightboxImage.classList.add("scale-95", "opacity-0");
    lightboxImage.src = nextSrc;
    lightboxImage.alt = nextAlt;

    const showLightboxImage = () => {
      lightboxImage.classList.remove("scale-95", "opacity-0");
      lightboxImage.classList.add("scale-100", "opacity-100");
    };

    lightboxImage.addEventListener("load", showLightboxImage, {
      once: true,
    });

    if (lightboxImage.complete) {
      requestAnimationFrame(showLightboxImage);
    }
  };

  triggers.forEach((button, index) => {
    button.addEventListener("click", () => {
      showImageAt(index);
      if (!dialog.open) {
        dialog.showModal();
      }
    });
  });

  prevButton?.addEventListener("click", () => {
    showImageAt(currentIndex - 1);
  });

  nextButton?.addEventListener("click", () => {
    showImageAt(currentIndex + 1);
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showImageAt(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showImageAt(currentIndex + 1);
    }
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}
