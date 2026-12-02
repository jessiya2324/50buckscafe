(() => {
  const menuGrid = document.querySelector("[data-menu-grid]");
  const menuFilters = document.querySelector("[data-menu-filters]");
  const menuResultStatus = document.querySelector("[data-menu-results]");
  const catalog = window.fiftyBucksMenuData;
  const categoryFallbackImages = {
    combos: "assets/images/menu-source-00.jpg",
    "pizza-veg": "assets/images/menu-source-08.jpg",
    "chicken-pizza": "assets/images/menu-source-11.jpg",
    sandwich: "assets/images/hero-club-sandwich.jpg",
    omelette: "assets/images/category-starters.png",
    "non-veg-starters": "assets/images/menu-source-23.jpg",
    "decker-burger": "assets/images/food-chicken-burger.webp",
    "veg-starters": "assets/images/category-starters.png",
    "hot-coffees": "assets/images/menu-cafe-header.jpg",
    "milk-shake": "assets/images/food-mango-shake.webp",
    "lemon-and-mojito": "assets/images/food-mango-shake.webp",
    pasta: "assets/images/food-white-pasta.webp",
    desserts: "assets/images/category-desserts.png",
    "tender-coconut-milk-shake": "assets/images/food-mango-shake.webp",
    "lassi-sweet-and-curd": "assets/images/food-rose-milk.webp",
    "water-bottle": "assets/images/food-mango-shake.webp",
    "veg-burger": "assets/images/food-chicken-burger.webp",
    "beef-burger": "assets/images/food-chicken-burger.webp",
    "chicken-burger": "assets/images/food-chicken-burger.webp",
    "french-macaron-5-pieces": "assets/images/menu-source-25.jpg",
    wrap: "assets/images/hero-club-sandwich.jpg",
    salad: "assets/images/blog-italian-pasta.jpg"
  };
  const orderMenuUrl = "https://myvmenu.com/50bucks";

  if (menuGrid && menuFilters && Array.isArray(catalog)) {
    const makeElement = (tagName, className, text) => {
      const element = document.createElement(tagName);
      if (className) element.className = className;
      if (text) element.textContent = text;
      return element;
    };
    const createFilter = (label, category, isActive = false) => {
      const button = makeElement("button", `menu-filter${isActive ? " is-active" : ""}`, label);
      button.type = "button";
      button.dataset.menuFilter = category;
      button.setAttribute("aria-pressed", String(isActive));
      return button;
    };
    const totalItems = catalog.reduce((count, category) => count + category.items.length, 0);

    menuFilters.replaceChildren(createFilter(`All (${totalItems})`, "all", true));
    catalog.forEach((category) => {
      menuFilters.append(createFilter(`${category.category} (${category.items.length})`, category.slug));
    });

    const cards = [];
    catalog.forEach((category) => {
      category.items.forEach((item, index) => {
        const card = makeElement("article", "menu-card menu-card-enter");
        card.dataset.menuItem = "";
        card.dataset.category = category.slug;
        card.style.setProperty("--card-delay", `${(index % 8) * 40}ms`);

        const imageLink = makeElement("a", "menu-card-image");
        imageLink.href = orderMenuUrl;
        imageLink.target = "_blank";
        imageLink.rel = "noopener noreferrer";
        imageLink.setAttribute("aria-label", `View ${item.name} in the online menu`);

        const image = document.createElement("img");
        image.src = item.image || categoryFallbackImages[category.slug] || "assets/images/category-mains.png";
        image.alt = item.image ? item.name : "";
        image.width = 900;
        image.height = 600;
        image.loading = "lazy";
        imageLink.append(image);

        const copy = makeElement("div", "menu-card-copy");
        copy.append(makeElement("p", "menu-card-category", category.category));

        const title = makeElement("div", "menu-card-title");
        title.append(makeElement("h3", "", item.name));
        title.append(makeElement("span", "menu-price", item.price));
        copy.append(title);
        copy.append(makeElement("p", "", item.description));

        const orderLink = makeElement("a", "menu-order-link");
        orderLink.href = orderMenuUrl;
        orderLink.target = "_blank";
        orderLink.rel = "noopener noreferrer";
        orderLink.append(document.createTextNode("Order online "));
        orderLink.append(makeElement("span", "", "↗"));
        orderLink.setAttribute("aria-label", `Order ${item.name} online`);
        copy.append(orderLink);

        card.append(imageLink, copy);
        cards.push(card);
      });
    });
    menuGrid.replaceChildren(...cards);
    if (menuResultStatus) {
      menuResultStatus.textContent = `Showing all ${totalItems} menu items across ${catalog.length} categories.`;
    }
  }

  const filterButtons = [...document.querySelectorAll("[data-menu-filter]")];
  const menuItems = [...document.querySelectorAll("[data-menu-item]")];

  if (filterButtons.length && menuItems.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selectedCategory = button.dataset.menuFilter;
        filterButtons.forEach((filterButton) => {
          const isActive = filterButton === button;
          filterButton.classList.toggle("is-active", isActive);
          filterButton.setAttribute("aria-pressed", String(isActive));
        });
        menuItems.forEach((item) => {
          const isVisible = selectedCategory === "all" || item.dataset.category === selectedCategory;
          item.hidden = !isVisible;
          if (isVisible) item.classList.add("is-visible");
        });
        if (menuResultStatus) {
          const category = catalog?.find((entry) => entry.slug === selectedCategory);
          const visibleCount = menuItems.filter((item) => !item.hidden).length;
          menuResultStatus.textContent = category
            ? `Showing ${visibleCount} items in ${category.category}.`
            : `Showing all ${visibleCount} menu items across ${catalog?.length || 0} categories.`;
        }
      });
    });
  }

  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxImage = document.querySelector("[data-lightbox-image]");
  const lightboxCaption = document.querySelector("[data-lightbox-caption]");
  const lightboxClose = document.querySelector("[data-lightbox-close]");

  if (lightbox && lightboxImage && lightboxCaption) {
    document.querySelectorAll("[data-lightbox-target]").forEach((imageButton) => {
      imageButton.addEventListener("click", () => {
        lightboxImage.src = imageButton.dataset.full;
        lightboxImage.alt = imageButton.dataset.caption || "";
        lightboxImage.hidden = false;
        lightboxCaption.textContent = imageButton.dataset.caption || "";
        if (typeof lightbox.showModal === "function") lightbox.showModal();
        else lightbox.setAttribute("open", "");
      });
    });
    lightbox.addEventListener("close", () => {
      lightboxImage.hidden = true;
      lightboxImage.removeAttribute("src");
    });
    lightboxClose?.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }

  const contactForm = document.querySelector("[data-contact-form]");
  const contactStatus = document.querySelector("[data-contact-status]");
  if (contactForm instanceof HTMLFormElement && contactStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const formData = new FormData(contactForm);
      const subject = String(formData.get("subject") || "").trim();
      const body = [
        `Name: ${String(formData.get("name") || "").trim()}`,
        `Email: ${String(formData.get("email") || "").trim()}`,
        `Phone: ${String(formData.get("phone") || "").trim()}`,
        "",
        String(formData.get("message") || "").trim()
      ].join("\n");
      contactStatus.textContent = "Opening your email app with this message addressed to our team.";
      window.location.href = `mailto:proprietor@50buckscafe.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  const posts = {
    pumpkin: {
      title: "Pumpkin-Flavored Item Coming to Trader Joe’s",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus viverra orci sed…",
      image: "assets/images/blog-pasta.jpg",
      imageAlt: "Citrus fruits sliced on a light background"
    },
    tacos: {
      title: "You Can Finally Recycle Your Used Taco Bell Packets",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      image: "assets/images/blog-tacos.jpg",
      imageAlt: "A sliced melon on a light background"
    },
    italian: {
      title: "Italy Alleges the U.S. Could Be Sending Pasta to U.K.",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      image: "assets/images/blog-italian-pasta.jpg",
      imageAlt: "A salad being served at a table"
    }
  };

  const article = document.querySelector("[data-blog-article]");
  if (article) {
    const slug = new URLSearchParams(window.location.search).get("post") || "pumpkin";
    const post = posts[slug];
    const title = article.querySelector("[data-post-title]");
    const breadcrumb = article.querySelector("[data-post-breadcrumb]");
    const image = article.querySelector("[data-post-image]");
    const description = article.querySelector("[data-post-description]");

    if (post) {
      document.title = `${post.title} | 50 Bucks Cafe`;
      if (title) title.textContent = post.title;
      if (breadcrumb) breadcrumb.textContent = post.title;
      if (image) {
        image.src = post.image;
        image.alt = post.imageAlt;
      }
      if (description) description.textContent = post.description;
    } else {
      document.title = "Story Not Found | 50 Bucks Cafe";
      if (title) title.textContent = "Story not found";
      if (breadcrumb) breadcrumb.textContent = "Story not found";
      if (image) image.hidden = true;
      if (description) description.textContent = "Browse the latest food stories and cafe updates on our blog.";
    }
  }

})();
