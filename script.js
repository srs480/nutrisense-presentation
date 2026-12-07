document.addEventListener("DOMContentLoaded", () => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const progressFill = document.getElementById("progressFill");
  const slideCounter = document.getElementById("slideCounter");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const overviewBtn = document.getElementById("overviewBtn");
  const overviewModal = document.getElementById("overviewModal");
  const closeOverview = document.getElementById("closeOverview");
  const overviewGrid = document.getElementById("overviewGrid");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  let current = 0;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function renderSlide(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));

    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === current);
    });

    const progress = ((current + 1) / slides.length) * 100;
    progressFill.style.width = `${progress}%`;
    slideCounter.textContent = `${pad(current + 1)} / ${pad(slides.length)}`;

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;

    // Update URL hash so slides can be shared directly
    history.replaceState(null, "", `#slide-${current + 1}`);
    syncOverviewSelection();
  }

  // Build Slide Overview Grid
  function buildOverview() {
    overviewGrid.innerHTML = "";
    slides.forEach((slide, idx) => {
      const btn = document.createElement("button");
      btn.className = "overview-thumb";
      btn.innerHTML = `
        <span>SLIDE ${pad(idx + 1)}</span>
        <strong>${slide.dataset.title || `Slide ${idx + 1}`}</strong>
      `;
      btn.addEventListener("click", () => {
        renderSlide(idx);
        overviewModal.hidden = true;
      });
      overviewGrid.appendChild(btn);
    });
  }

  function syncOverviewSelection() {
    const thumbs = overviewGrid.querySelectorAll(".overview-thumb");
    thumbs.forEach((t, idx) => t.classList.toggle("current", idx === current));
  }

  // Button Events
  prevBtn.addEventListener("click", () => renderSlide(current - 1));
  nextBtn.addEventListener("click", () => renderSlide(current + 1));

  overviewBtn.addEventListener("click", () => {
    overviewModal.hidden = !overviewModal.hidden;
  });

  closeOverview.addEventListener("click", () => {
    overviewModal.hidden = true;
  });

  overviewModal.addEventListener("click", (e) => {
    if (e.target === overviewModal) overviewModal.hidden = true;
  });

  fullscreenBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  // Keyboard Navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
      if (overviewModal.hidden) {
        e.preventDefault();
        renderSlide(current + 1);
      }
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      if (overviewModal.hidden) {
        e.preventDefault();
        renderSlide(current - 1);
      }
    } else if (e.key.toLowerCase() === "g") {
      overviewModal.hidden = !overviewModal.hidden;
    } else if (e.key.toLowerCase() === "f") {
      fullscreenBtn.click();
    } else if (e.key === "Escape") {
      overviewModal.hidden = true;
    }
  });

  // Touch Swipe Navigation
  let touchStartX = 0;
  document.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  document.addEventListener("touchend", (e) => {
    const delta = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(delta) > 55) {
      renderSlide(delta < 0 ? current + 1 : current - 1);
    }
  }, { passive: true });

  // Interactive ER Diagram Domain Filter (Slide 4)
  const erdFilters = document.getElementById("erdFilters");
  const erdTables = document.querySelectorAll(".erd-table");

  if (erdFilters) {
    erdFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".erd-filter");
      if (!btn) return;

      erdFilters.querySelectorAll(".erd-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const domain = btn.dataset.domain;
      erdTables.forEach((tbl) => {
        if (domain === "all") {
          tbl.classList.remove("dimmed", "highlighted");
        } else {
          const match = tbl.dataset.domain === domain;
          tbl.classList.toggle("highlighted", match);
          tbl.classList.toggle("dimmed", !match);
        }
      });
    });
  }

  // Interactive Scan Output Filter (Slide 7)
  const scanFilters = document.getElementById("scanFilters");
  const scanItems = document.querySelectorAll(".scan-item");

  if (scanFilters) {
    scanFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".scan-btn");
      if (!btn) return;

      scanFilters.querySelectorAll(".scan-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      scanItems.forEach((item) => {
        item.style.display =
          filter === "all" || item.dataset.status === filter ? "flex" : "none";
      });
    });
  }

  // Initial Load (supports #slide-N deep linking)
  buildOverview();
  const hashMatch = window.location.hash.match(/#slide-(\d+)/);
  const startSlide = hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0;
  renderSlide(startSlide);
});
