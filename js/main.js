// ===================================
// CONFIGURACIÓN GLOBAL
// ===================================
const CONFIG = {
  whatsapp: '+51960174627',
  email: 'javierdg9@hotmail.com',
  services: {
    mixmaster: { name: 'Mix & Master', price: 150 },
    produccion: { name: 'Producción Completa', price: 900 },
    tuning: { name: 'Tuning & Edición', price: 50 },
    coaching: { name: 'Coaching Vocal', price: 100 }
  }
};

// ===================================
// MÓDULO: MOBILE MENU
// ===================================
class MobileMenu {
  constructor() {
    this.hamburger = document.getElementById('hamburger');
    this.nav = document.getElementById('nav');
    this.header = document.getElementById('header');
    this.init();
  }

  init() {
    this.hamburger.addEventListener('click', () => this.toggle());
    
    // Cerrar al hacer click en un link
    document.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => this.close());
    });
    
    // Header scroll effect
    window.addEventListener('scroll', () => this.handleScroll());
  }

  toggle() {
    this.hamburger.classList.toggle('active');
    this.nav.classList.toggle('active');
    document.body.style.overflow = this.nav.classList.contains('active') ? 'hidden' : '';
  }

  close() {
    this.hamburger.classList.remove('active');
    this.nav.classList.remove('active');
    document.body.style.overflow = '';
  }

  handleScroll() {
    this.header.classList.toggle('scrolled', window.scrollY > 50);
  }
}

// ===================================
// MÓDULO: CAROUSEL HERO
// ===================================
class Carousel {
  constructor() {
    this.track = document.querySelector('.carousel__track');
    this.slides = document.querySelectorAll('.carousel__slide');
    this.dotsContainer = document.getElementById('carouselDots');
    this.currentSlide = 0;
    this.autoplayInterval = 3000;
    this.init();
  }

  init() {
    this.createDots();
    this.showSlide(0);
    this.startAutoplay();
    
    // Touch support
    let touchStartX = 0;
    this.track.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    });
    
    this.track.addEventListener('touchend', e => {
      const touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? this.next() : this.prev();
      }
    });
  }

  createDots() {
    this.slides.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.className = 'carousel__dot';
      dot.addEventListener('click', () => this.showSlide(index));
      this.dotsContainer.appendChild(dot);
    });
  }

  showSlide(index) {
    this.slides.forEach(slide => slide.classList.remove('active'));
    this.dotsContainer.querySelectorAll('.carousel__dot').forEach(dot => dot.classList.remove('active'));
    
    this.slides[index].classList.add('active');
    this.dotsContainer.children[index].classList.add('active');
    this.currentSlide = index;
  }

  next() {
    const nextIndex = (this.currentSlide + 1) % this.slides.length;
    this.showSlide(nextIndex);
  }

  prev() {
    const prevIndex = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
    this.showSlide(prevIndex);
  }

  startAutoplay() {
    setInterval(() => this.next(), this.autoplayInterval);
  }
}

// ===================================
// MÓDULO: CARRITO DE COTIZACIÓN
// ===================================
class QuoteCart {
  constructor() {
    this.items = [];
    this.modal = document.getElementById('quoteModal');
    this.cartItemsEl = document.getElementById('cartItems');
    this.cartTotalEl = document.getElementById('cartTotal');
    this.init();
  }

  init() {
    // Event listeners para botones de servicio
    document.querySelectorAll('.service-card__cta').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const serviceId = e.currentTarget.dataset.service;
        this.addService(serviceId);
      });
    });

    // CTA header y hero
    document.getElementById('ctaHeader')?.addEventListener('click', () => this.open());
    document.getElementById('ctaHero')?.addEventListener('click', () => {
      document.getElementById('portfolio').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('ctaFinal')?.addEventListener('click', () => this.open());

    // Modal controls
    document.getElementById('modalOverlay').addEventListener('click', () => this.close());
    document.getElementById('modalClose').addEventListener('click', () => this.close());
    document.getElementById('sendQuote').addEventListener('click', () => this.sendToWhatsApp());
  }

  addService(serviceId) {
    const service = CONFIG.services[serviceId];
    if (!service) return;

    // No duplicar servicios
    if (this.items.find(item => item.id === serviceId)) {
      this.showNotification('Servicio ya agregado');
      return;
    }

    this.items.push({ id: serviceId, ...service });
    this.updateModal();
    this.open();
    this.showNotification(`${service.name} agregado`);
  }

  removeService(serviceId) {
    this.items = this.items.filter(item => item.id !== serviceId);
    this.updateModal();
  }

  updateModal() {
    // Limpiar items
    this.cartItemsEl.innerHTML = '';
    
    if (this.items.length === 0) {
      this.cartItemsEl.innerHTML = '<p style="color: var(--text-secondary);">No hay servicios agregados</p>';
      this.cartTotalEl.textContent = 'S/ 0';
      return;
    }

    // Render items
    this.items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <span>${item.name}</span>
        <div>
          <strong>S/ ${item.price}</strong>
          <button class="cart-item__remove" onclick="quoteCart.removeService('${item.id}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      `;
      this.cartItemsEl.appendChild(div);
    });

    // Total
    const total = this.items.reduce((sum, item) => sum + item.price, 0);
    this.cartTotalEl.textContent = `S/ ${total}`;
  }

  open() {
    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  sendToWhatsApp() {
    const projectDetails = document.getElementById('projectDetails').value;
    const total = this.items.reduce((sum, item) => sum + item.price, 0);
    
    let message = `🎵 COTIZACIÓN MUSIFY\n\n`;
    message += `Servicios solicitados:\n`;
    this.items.forEach(item => {
      message += `• ${item.name}: S/ ${item.price}\n`;
    });
    message += `\nTotal: S/ ${total}\n\n`;
    if (projectDetails) {
      message += `Detalles del proyecto:\n${projectDetails}\n\n`;
    }
    message += `¿Podemos agendar una llamada?`;

    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    
    // Reset
    this.items = [];
    this.updateModal();
    document.getElementById('projectDetails').value = '';
    this.close();
  }

  showNotification(msg) {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--success);
      color: white;
      padding: 1rem;
      border-radius: 8px;
      z-index: 3000;
      font-weight: 600;
      transform: translateX(100%);
      transition: transform 0.3s;
    `;
    notification.textContent = msg;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// ===================================
// MÓDULO: SCROLL ANIMATIONS
// ===================================
class ScrollAnimations {
  constructor() {
    this.elements = document.querySelectorAll('.reveal');
    this.init();
  }

  init() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    this.elements.forEach(el => observer.observe(el));
  }
}

// ===================================
// MÓDULO: PORTFOLIO EXPAND
// ===================================
class PortfolioExpand {
  constructor() {
    this.init();
  }

  init() {
    document.querySelectorAll('.portfolio-item__expand').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const albumId = e.currentTarget.dataset.album;
        const tracks = document.getElementById(`${albumId}-tracks`);
        const isOpen = tracks.classList.contains('active');
        
        // Close all
        document.querySelectorAll('.portfolio-item__tracks').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.portfolio-item__expand i').forEach(i => i.classList.remove('fa-chevron-up'));
        
        if (!isOpen) {
          tracks.classList.add('active');
          e.currentTarget.querySelector('i').classList.add('fa-chevron-up');
        }
      });
    });
  }
}

// ===================================
// MÓDULO: FAQ ACCORDION
// ===================================
class FAQAccordion {
  constructor() {
    this.init();
  }

  init() {
    document.querySelectorAll('.faq__item').forEach(item => {
      item.addEventListener('toggle', (e) => {
        // Close others
        if (e.target.open) {
          document.querySelectorAll('.faq__item').forEach(other => {
            if (other !== e.target && other.open) {
              other.open = false;
            }
          });
        }
      });
    });
  }
}

// ===================================
// INICIALIZACIÓN
// ===================================
document.addEventListener('DOMContentLoaded', () => {
  // Inicializar módulos
  new MobileMenu();
  new Carousel();
  const quoteCart = new QuoteCart();
  new ScrollAnimations();
  new PortfolioExpand();
  new FAQAccordion();

  // Exponer quoteCart global para botones remove
  window.quoteCart = quoteCart;

  // Newsletter form
  document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('¡Gracias por suscribirte! Pronto recibirás tips de producción.');
    e.target.reset();
  });

  console.log('🎵 Musify Landing activa. Módulos cargados:', {
    menu: '✓',
    carousel: '✓',
    cart: '✓',
    animations: '✓'
  });
});