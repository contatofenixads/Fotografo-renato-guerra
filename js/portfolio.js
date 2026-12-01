(function () {
  "use strict";
  var data = window.RGF_PORTFOLIO;
  if (!data) return;
  var root = document.body.getAttribute("data-asset-root") || "";
  var segment = document.body.getAttribute("data-segment");
  var categoryId = document.body.getAttribute("data-category");
  var esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  };
  var asset = function (path) { return root + path; };
  var categories = data.categories;
  var categoryById = function (id) {
    return categories.filter(function (item) { return item.id === id; })[0];
  };
  var oldCategory = new URLSearchParams(location.search).get("cat");
  var oldRoutes = {
    comercial: "comercial/",
    casamentos: "eventos/casamentos/",
    batizados: "eventos/batizados/",
    aniversarios: "eventos/aniversarios/",
    bodas: "eventos/",
    religiosas: "eventos/",
    ensaios: "comercial/"
  };
  if (oldCategory && oldRoutes[oldCategory] && document.body.hasAttribute("data-portfolio-index")) {
    window.location.replace(root + oldRoutes[oldCategory]);
    return;
  }
  var segmentGrid = document.getElementById("category-grid");
  if (segmentGrid && segment) {
    var segmentCategories = categories.filter(function (item) { return item.segment === segment; });
    if (!segmentGrid.querySelector(".category-card")) {
      segmentCategories.forEach(function (item) {
        var image = data.images.filter(function (photo) { return photo.category === item.id; })[item.coverIndex || 0];
        if (!image) return;
        var card = document.createElement("a");
        card.className = "category-card reveal";
        card.href = asset(item.path);
        card.innerHTML = '<img src="' + esc(asset(image.thumb)) + '" srcset="' + esc(asset(image.thumb)) + ' 820w, ' + esc(asset(image.full)) + ' 2560w" sizes="(max-width: 640px) 90vw, (max-width: 920px) 44vw, 560px" alt="' + esc(image.alt) + '" loading="lazy" decoding="async" width="' + image.width + '" height="' + image.height + '"><span class="category-card__body"><span class="category-card__meta">' + item.count + ' fotografias</span><h2>' + esc(item.title) + '</h2><p>' + esc(item.description) + '</p><span class="btn btn--ghost">Ver galeria</span></span>';
        segmentGrid.appendChild(card);
      });
    }
    document.querySelectorAll(".segment-count").forEach(function (node) {
      node.textContent = segmentCategories.length + " categorias";
    });
  }
  var gallery = document.getElementById("category-gallery");
  var category = categoryById(categoryId);
  if (!gallery || !category) return;
  var photos = data.images.filter(function (photo) { return photo.category === category.id; });
  var visibleCount = 18;
  var loadMore = document.getElementById("gallery-more");
  var lightbox = document.getElementById("lightbox");
  var lightboxImage = lightbox.querySelector("img");
  var lightboxCount = lightbox.querySelector(".lb-count");
  var lightboxCaption = lightbox.querySelector(".lb-caption");
  var currentIndex = 0;
  var opener = null;
  function createPhoto(photo, index) {
    var figure = document.createElement("figure");
    figure.className = "gallery-item";
    figure.hidden = index >= visibleCount;
    var button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Ampliar " + photo.alt);
    var image = document.createElement("img");
    image.src = asset(photo.thumb);
    image.srcset = asset(photo.thumb) + " 820w, " + asset(photo.full) + " 2560w";
    image.sizes = "(max-width: 420px) calc(100vw - 40px), (max-width: 920px) calc((100vw - 48px) / 2), 380px";
    image.alt = photo.alt;
    image.width = photo.width;
    image.height = photo.height;
    image.loading = index < 6 ? "eager" : "lazy";
    image.decoding = "async";
    button.appendChild(image);
    button.addEventListener("click", function () { openLightbox(index, button); });
    figure.appendChild(button);
    gallery.appendChild(figure);
  }
  function updateLightbox() {
    var photo = photos[currentIndex];
    lightboxImage.src = asset(photo.full);
    lightboxImage.alt = photo.alt;
    lightboxCount.textContent = (currentIndex + 1) + " / " + photos.length;
    lightboxCaption.textContent = photo.sourceName;
  }
  function openLightbox(index, button) {
    currentIndex = index;
    opener = button;
    updateLightbox();
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lb-close").focus();
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightboxImage.removeAttribute("src");
    document.body.style.overflow = "";
    if (opener) opener.focus();
  }
  function stepLightbox(direction) {
    currentIndex = (currentIndex + direction + photos.length) % photos.length;
    updateLightbox();
  }
  photos.forEach(createPhoto);
  if (loadMore) {
    loadMore.hidden = photos.length <= visibleCount;
    loadMore.addEventListener("click", function () {
      visibleCount += 18;
      Array.prototype.forEach.call(gallery.children, function (figure, index) {
        if (index < visibleCount) figure.hidden = false;
      });
      loadMore.hidden = visibleCount >= photos.length;
    });
  }
  lightbox.querySelector(".lb-close").addEventListener("click", closeLightbox);
  lightbox.querySelector(".lb-prev").addEventListener("click", function () { stepLightbox(-1); });
  lightbox.querySelector(".lb-next").addEventListener("click", function () { stepLightbox(1); });
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (event) {
    if (!lightbox.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });
  var touchStart = null;
  lightbox.addEventListener("touchstart", function (event) {
    touchStart = event.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener("touchend", function (event) {
    if (touchStart === null) return;
    var difference = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(difference) > 48) stepLightbox(difference > 0 ? -1 : 1);
    touchStart = null;
  }, { passive: true });
})();
