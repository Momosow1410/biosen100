// Variables globales
let cart = JSON.parse(localStorage.getItem("biosen-cart")) || [];

// Initialisation au chargement de la page
document.addEventListener("DOMContentLoaded", function () {
  initializeApp();
});

function initializeApp() {
  setupNavigation();
  setupCartFunctionality();
  setupProductButtons();
  updateCartCount();

  // Page spécifique initializations
  const currentPage = getCurrentPage();

  switch (currentPage) {
    case "produits":
      setupDetoxAlerts();
      break;
    case "panier":
      initializeCheckout();
      break;
    case "contact":
      setupContactForm();
      setupFAQ();
      break;
    case "a-propos":
      setupVideoTestimonials();
      break;
  }

  // Animations d'entrée
  animateOnScroll();
}

// Utilitaire pour déterminer la page actuelle
function getCurrentPage() {
  const path = window.location.pathname;
  if (path.includes("produits")) return "produits";
  if (path.includes("panier")) return "panier";
  if (path.includes("contact")) return "contact";
  if (path.includes("a-propos")) return "a-propos";
  if (path.includes("plats-regime")) return "plats-regime";
  if (path.includes("dietetiques")) return "dietetiques";
  return "accueil";
}

// Configuration de la navigation
function setupNavigation() {
  const hamburger = document.querySelector(".hamburger");
  const navMenu = document.querySelector(".nav-menu");

  if (hamburger && navMenu) {
    hamburger.addEventListener("click", function () {
      hamburger.classList.toggle("active");
      navMenu.classList.toggle("active");
    });

    // Fermer le menu mobile lors du clic sur un lien
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("active");
        navMenu.classList.remove("active");
      });
    });
  }
}

// Gestion du panier
function setupCartFunctionality() {
  const cartBtn = document.getElementById("cart-btn");
  const cartModal = document.getElementById("cart-modal");
  const closeModal = document.querySelector(".close");
  const checkoutBtn = document.getElementById("checkout-btn");
  const clearCartBtn = document.getElementById("clear-cart-btn");

  if (cartBtn) {
    cartBtn.addEventListener("click", () => {
      if (cartModal) {
        displayCartModal();
        cartModal.style.display = "block";
      } else {
        // Rediriger vers la page panier si on n'est pas sur la page produits
        window.location.href = "panier.html";
      }
    });
  }

  if (closeModal && cartModal) {
    closeModal.addEventListener("click", () => {
      cartModal.style.display = "none";
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      window.location.href = "panier.html";
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", clearCart);
  }

  // Fermer le modal en cliquant à l'extérieur
  if (cartModal) {
    window.addEventListener("click", (e) => {
      if (e.target === cartModal) {
        cartModal.style.display = "none";
      }
    });
  }
}

// Configuration des boutons d'ajout au panier
function setupProductButtons() {
  const addToCartButtons = document.querySelectorAll(".add-to-cart-btn");

  addToCartButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const productName = this.dataset.name;
      const productPrice = parseInt(this.dataset.price);
      const productCategory = this.dataset.category;

      // Vérifier si c'est un produit détox
      if (this.classList.contains("detox-product")) {
        showDetoxAlert(productName, productPrice, productCategory);
      } else {
        addToCart(productName, productPrice, productCategory);
        showAddedToCartFeedback(this);
      }
    });
  });
}

// Alerte pour les produits détox
function setupDetoxAlerts() {
  const detoxAlert = document.getElementById("detox-alert");
  const detoxConfirm = document.getElementById("detox-confirm");
  const detoxCancel = document.getElementById("detox-cancel");

  if (detoxAlert && detoxConfirm && detoxCancel) {
    detoxConfirm.addEventListener("click", () => {
      const productData = detoxAlert.dataset;
      addToCart(
        productData.name,
        parseInt(productData.price),
        productData.category
      );
      detoxAlert.style.display = "none";

      // Trouver le bouton correspondant pour le feedback
      const button = document.querySelector(
        `[data-name="${productData.name}"]`
      );
      if (button) {
        showAddedToCartFeedback(button);
      }
    });

    detoxCancel.addEventListener("click", () => {
      detoxAlert.style.display = "none";
    });
  }
}

function showDetoxAlert(productName, productPrice, productCategory) {
  const detoxAlert = document.getElementById("detox-alert");
  if (detoxAlert) {
    detoxAlert.dataset.name = productName;
    detoxAlert.dataset.price = productPrice;
    detoxAlert.dataset.category = productCategory;
    detoxAlert.style.display = "block";
  }
}

// Ajouter un produit au panier
function addToCart(name, price, category) {
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: Date.now(),
      name: name,
      price: price,
      category: category,
      quantity: 1,
    });
  }

  saveCart();
  updateCartCount();

  // Animation de succès
  showNotification("Produit ajouté au panier !", "success");
}

// Retirer un produit du panier
function removeFromCart(itemId) {
  cart = cart.filter((item) => item.id !== itemId);
  saveCart();
  updateCartCount();

  // Refresh de l'affichage si on est sur la page panier
  if (getCurrentPage() === "panier") {
    displayCartItems();
  } else {
    displayCartModal();
  }
}

// Vider le panier
function clearCart() {
  if (confirm("Êtes-vous sûr de vouloir vider votre panier ?")) {
    cart = [];
    saveCart();
    updateCartCount();

    if (getCurrentPage() === "panier") {
      displayCartItems();
    } else {
      displayCartModal();
    }

    showNotification("Panier vidé", "info");
  }
}

// Sauvegarder le panier
function saveCart() {
  localStorage.setItem("biosen-cart", JSON.stringify(cart));
}

// Mettre à jour le compteur du panier
function updateCartCount() {
  const cartCount = document.getElementById("cart-count");
  if (cartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (totalItems > 0) {
      cartCount.style.display = "flex";
    } else {
      cartCount.style.display = "none";
    }
  }
}

// Afficher le modal du panier
function displayCartModal() {
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");

  if (!cartItems || !cartTotal) return;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
    cartTotal.textContent = "0";
    return;
  }

  let html = "";
  let total = 0;

  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    html += `
            <div class="cart-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <small class="item-category">${item.category}</small>
                    <div class="item-quantity">Quantité: ${item.quantity}</div>
                </div>
                <div class="item-actions">
                    <span class="item-price">${formatPrice(itemTotal)}</span>
                    <button class="remove-item" onclick="removeFromCart(${
                      item.id
                    })">Retirer</button>
                </div>
            </div>
        `;
  });

  cartItems.innerHTML = html;
  cartTotal.textContent = formatPrice(total);
}

// Initialisation de la page panier/checkout
function initializeCheckout() {
  displayCartItems();
  setupOrderForm();

  // Vérifier si le panier est vide
  if (cart.length === 0) {
    showEmptyCartAlert();
  }
}

// Afficher les éléments du panier sur la page panier
function displayCartItems() {
  const cartItemsList = document.getElementById("cart-items-list");
  const totalAmount = document.getElementById("total-amount");

  if (!cartItemsList || !totalAmount) return;

  if (cart.length === 0) {
    cartItemsList.innerHTML =
      '<div class="empty-cart-message"><p>Votre panier est vide</p><a href="produits.html" class="btn btn-primary">Découvrir nos produits</a></div>';
    totalAmount.textContent = "0 FCFA";
    return;
  }

  let html = "";
  let total = 0;

  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    html += `
            <div class="cart-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <div class="item-category">${item.category}</div>
                    <div class="item-quantity">Quantité: ${item.quantity}</div>
                </div>
                <div class="item-price">${formatPrice(itemTotal)}</div>
                <button class="remove-item" onclick="removeFromCart(${
                  item.id
                })">×</button>
            </div>
        `;
  });

  cartItemsList.innerHTML = html;
  totalAmount.textContent = formatPrice(total);
}

// Configuration du formulaire de commande
function setupOrderForm() {
  const orderForm = document.getElementById("order-form");

  if (!orderForm) return;

  // Soumission du formulaire
  orderForm.addEventListener("submit", function (e) {
    e.preventDefault();
    processOrder(this);
  });
}

// Traitement de la commande
function processOrder(form) {
  if (cart.length === 0) {
    showNotification("Votre panier est vide !", "error");
    return;
  }

  const formData = new FormData(form);
  const orderData = {};

  for (let [key, value] of formData.entries()) {
    orderData[key] = value;
  }

  // Validation des champs obligatoires
  if (!validateOrderForm(orderData)) {
    showNotification("Veuillez remplir tous les champs obligatoires", "error");
    return;
  }

  // Création du message WhatsApp
  const message = createWhatsAppMessage(orderData);

  // Envoi vers WhatsApp
  const whatsappUrl = `https://wa.me/221777587340?text=${encodeURIComponent(
    message
  )}`;
  window.open(whatsappUrl, "_blank");

  // Vider le panier après commande
  setTimeout(() => {
    if (confirm("Commande envoyée ! Souhaitez-vous vider votre panier ?")) {
      clearCart();
    }
  }, 1000);
}

// Validation du formulaire de commande
function validateOrderForm(data) {
  const required = [
    "fullName",
    "age",
    "gender",
    "currentWeight",
    "objective",
    "isPregnant",
    "hasDisease",
    "isBreastfeeding",
  ];

  for (let field of required) {
    if (!data[field] || data[field].trim() === "") {
      return false;
    }
  }

  // Validation conditionnelle
  if (
    data.isPregnant === "Oui" &&
    (!data.pregnancyMonths || data.pregnancyMonths === "")
  ) {
    return false;
  }

  if (
    data.hasDisease === "Oui" &&
    (!data.diseaseDetails || data.diseaseDetails.trim() === "")
  ) {
    return false;
  }

  return true;
}

// Création du message WhatsApp
function createWhatsAppMessage(orderData) {
  let message = "🛒 NOUVELLE COMMANDE BIOSEN-100\n\n";

  // Informations client
  message += "👤 INFORMATIONS CLIENT:\n";
  message += `• Nom: ${orderData.fullName}\n`;
  message += `• Âge: ${orderData.age} ans\n`;
  message += `• Genre: ${orderData.gender}\n`;
  message += `• Poids actuel: ${orderData.currentWeight} kg\n`;
  message += `• Objectif: ${orderData.objective}\n`;

  if (orderData.weightToLose) {
    message += `• Poids à perdre: ${orderData.weightToLose} kg\n`;
  }

  if (orderData.weightToGain) {
    message += `• Poids à prendre: ${orderData.weightToGain} kg\n`;
  }

  message += `• Enceinte: ${orderData.isPregnant}`;
  if (orderData.pregnancyMonths) {
    message += ` (${orderData.pregnancyMonths} mois)`;
  }
  message += "\n";

  message += `• Maladies chroniques: ${orderData.hasDisease}`;
  if (orderData.diseaseDetails) {
    message += `\n  → ${orderData.diseaseDetails}`;
  }
  message += "\n";

  message += `• Allaitement: ${orderData.isBreastfeeding}\n\n`;

  // Produits commandés
  message += "🛍️ PRODUITS COMMANDÉS:\n";
  let total = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    message += `${index + 1}. ${item.name}\n`;
    message += `   • Catégorie: ${item.category}\n`;
    message += `   • Quantité: ${item.quantity}\n`;
    message += `   • Prix unitaire: ${formatPrice(item.price)}\n`;
    message += `   • Sous-total: ${formatPrice(itemTotal)}\n\n`;
  });

  message += `💰 TOTAL: ${formatPrice(total)}\n\n`;

  // Message spécifique détox si applicable
  const hasDetoxProduct = cart.some((item) => item.category === "Détox");
  if (hasDetoxProduct) {
    message += "⚠️ ATTENTION DÉTOX:\n";
    message +=
      "Le client a été informé que les produits Détox peuvent provoquer diarrhée et maux intenses car ils nettoient tout l'estomac. À prendre uniquement à la maison.\n\n";
  }

  // Notes additionnelles
  if (orderData.additionalNotes && orderData.additionalNotes.trim() !== "") {
    message += "📝 NOTES SUPPLÉMENTAIRES:\n";
    message += `${orderData.additionalNotes}\n\n`;
  }

  message += "✅ Commande automatique via le site BIOSEN-100";

  return message;
}

// Afficher l'alerte panier vide
function showEmptyCartAlert() {
  const emptyAlert = document.getElementById("empty-cart-alert");
  if (emptyAlert) {
    emptyAlert.style.display = "block";
  }
}

// Configuration du formulaire de contact
function setupContactForm() {
  const contactForm = document.getElementById("contact-form");

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      processContactForm(this);
    });
  }
}

// Traitement du formulaire de contact
function processContactForm(form) {
  const formData = new FormData(form);
  const contactData = {};

  for (let [key, value] of formData.entries()) {
    if (key !== "contactConsent") {
      // Exclure la checkbox des données
      contactData[key] = value;
    }
  }

  // Validation des champs obligatoires
  if (
    !contactData.contactName ||
    !contactData.contactPhone ||
    !contactData.contactSubject ||
    !contactData.contactMessage
  ) {
    showNotification("Veuillez remplir tous les champs obligatoires", "error");
    return;
  }

  // Création du message WhatsApp
  let message = "💬 NOUVEAU CONTACT BIOSEN-100\n\n";
  message += `👤 Nom: ${contactData.contactName}\n`;
  message += `📞 Téléphone: ${contactData.contactPhone}\n`;

  if (contactData.contactAge) {
    message += `🎂 Âge: ${contactData.contactAge} ans\n`;
  }

  message += `📋 Sujet: ${contactData.contactSubject}\n`;

  if (contactData.contactObjective) {
    message += `🎯 Objectif: ${contactData.contactObjective}\n`;
  }

  message += `\n💬 MESSAGE:\n${contactData.contactMessage}\n\n`;
  message += "✅ Contact automatique via le site BIOSEN-100";

  // Envoi vers WhatsApp
  const whatsappUrl = `https://wa.me/221777587340?text=${encodeURIComponent(
    message
  )}`;
  window.open(whatsappUrl, "_blank");

  showNotification(
    "Message envoyé ! Nous vous répondrons rapidement.",
    "success"
  );

  // Reset du formulaire
  form.reset();
}

// Configuration de la FAQ
function setupFAQ() {
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    question.addEventListener("click", () => {
      const isActive = item.classList.contains("active");

      // Fermer tous les autres items
      faqItems.forEach((otherItem) => {
        otherItem.classList.remove("active");
      });

      // Toggle l'item actuel
      if (!isActive) {
        item.classList.add("active");
      }
    });
  });
}

// Configuration des témoignages vidéo
function setupVideoTestimonials() {
  const videoCards = document.querySelectorAll(".video-card");

  videoCards.forEach((card) => {
    const playButton = card.querySelector(".play-button");

    if (playButton) {
      playButton.addEventListener("click", () => {
        // Ici on pourrait intégrer une vraie vidéo
        // Pour le moment, on affiche juste un message
        showNotification("Vidéo en cours de chargement...", "info");
      });
    }
  });
}

// Feedback visuel pour l'ajout au panier
function showAddedToCartFeedback(button) {
  const originalText = button.querySelector(".btn-text").textContent;
  button.classList.add("added");
  button.querySelector(".btn-text").textContent = "Ajouté !";

  setTimeout(() => {
    button.classList.remove("added");
    button.querySelector(".btn-text").textContent = originalText;
  }, 2000);
}

// Système de notifications
function showNotification(message, type = "info") {
  // Créer l'élément notification s'il n'existe pas
  let notification = document.getElementById("notification");
  if (!notification) {
    notification = document.createElement("div");
    notification.id = "notification";
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
    document.body.appendChild(notification);
  }

  // Définir la couleur selon le type
  const colors = {
    success: "#4caf50",
    error: "#f44336",
    warning: "#ff9800",
    info: "#2196F3",
  };

  notification.style.backgroundColor = colors[type] || colors.info;
  notification.textContent = message;

  // Afficher la notification
  setTimeout(() => {
    notification.style.transform = "translateX(0)";
  }, 100);

  // Masquer après 4 secondes
  setTimeout(() => {
    notification.style.transform = "translateX(400px)";
  }, 4000);
}

// Formatage du prix
function formatPrice(price) {
  return new Intl.NumberFormat("fr-FR").format(price) + " FCFA";
}

// Animation au scroll
function animateOnScroll() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fade-in-up");
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    }
  );

  // Observer les éléments animables
  const animatableElements = document.querySelectorAll(
    ".feature-card, .product-card, .range-card, .testimonial-card, .meal-card"
  );
  animatableElements.forEach((el) => {
    observer.observe(el);
  });
}

// Fonctions utilitaires
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function throttle(func, limit) {
  let lastFunc;
  let lastRan;
  return function () {
    const context = this;
    const args = arguments;
    if (!lastRan) {
      func.apply(context, args);
      lastRan = Date.now();
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(function () {
        if (Date.now() - lastRan >= limit) {
          func.apply(context, args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  };
}

// Gestion des erreurs globales
window.addEventListener("error", function (e) {
  console.error("Erreur JavaScript:", e.error);
  showNotification(
    "Une erreur s'est produite. Veuillez rafraîchir la page.",
    "error"
  );
});

// Performance monitoring
window.addEventListener("load", function () {
  // Mesurer le temps de chargement
  const loadTime = performance.now();
  if (loadTime > 3000) {
    console.warn("Temps de chargement élevé:", loadTime + "ms");
  }
});
