/**
 * Xclean Demo 1 - Interactive Functionality
 * Zero-dependency Vanilla JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Header
  const header = document.querySelector('.site-header');
  const handleScroll = () => {
    if (window.scrollY > 80) {
      header.classList.add('is-sticky');
    } else {
      header.classList.remove('is-sticky');
    }

  };

  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // ==========================================================================
  // 2. Hero Slider Implementation (Continuous Auto-Slideable Banner)
  // ==========================================================================
  const slides = document.querySelectorAll('.hero-slider-section .slide');
  const dots = document.querySelectorAll('.slider-dot');
  const prevBtn = document.querySelector('.slider-prev');
  const nextBtn = document.querySelector('.slider-next');
  const progressBar = document.querySelector('.slider-progress-fill');
  let currentSlide = 0;
  let slideInterval;
  const SLIDE_DURATION = 4800; // 4.8s per slide

  function resetProgressBar() {
    if (!progressBar) return;
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
    void progressBar.offsetWidth; // Force DOM reflow
    progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
    progressBar.style.width = '100%';
  }

  function showSlide(index) {
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;
    currentSlide = index;

    slides.forEach((slide, i) => {
      const isActive = (i === currentSlide);
      slide.classList.toggle('active', isActive);

      // Re-trigger Craft Combine text reveal on active slide
      const slideTexts = slide.querySelectorAll('.cc-text-reveal, .cc-fade-reveal');
      if (isActive) {
        slide.classList.remove('is-inview');
        slideTexts.forEach(el => el.classList.remove('is-inview'));
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            slide.classList.add('is-inview');
            slideTexts.forEach(el => el.classList.add('is-inview'));
          });
        });
      } else {
        slide.classList.remove('is-inview');
        slideTexts.forEach(el => el.classList.remove('is-inview'));
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });

    resetProgressBar();
  }

  function startSlideTimer() {
    stopSlideTimer();
    resetProgressBar();
    slideInterval = setInterval(() => {
      showSlide(currentSlide + 1);
    }, SLIDE_DURATION);
  }

  function stopSlideTimer() {
    if (slideInterval) clearInterval(slideInterval);
  }

  // Initialize Craft Combine animations for all headings and hero slides
  initCraftCombineTextAnimations();

  if (slides.length > 0) {
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
        startSlideTimer();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        showSlide(currentSlide - 1);
        startSlideTimer();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        showSlide(idx);
        startSlideTimer();
      });
    });

    // Touch swipe support on mobile
    const sliderContainer = document.querySelector('.hero-slider-section');
    if (sliderContainer) {
      let touchStartX = 0;
      sliderContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      sliderContainer.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (diff > 50) {
          showSlide(currentSlide + 1);
          startSlideTimer();
        } else if (diff < -50) {
          showSlide(currentSlide - 1);
          startSlideTimer();
        }
      }, { passive: true });
    }

    // Play entrance animation for slide 1 and begin auto-slide timer
    showSlide(0);
    startSlideTimer();
  }

  // 4. Mobile Drawer Navigation
  const hamburgerBtn = document.querySelector('.hamburger-btn');
  const closeBtn = document.querySelector('.mobile-close-btn');
  const drawer = document.querySelector('.mobile-drawer');
  const backdrop = document.querySelector('.drawer-backdrop');

  function openDrawer() {
    drawer.classList.add('open');
    backdrop.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer.classList.remove('open');
    backdrop.classList.remove('show');
    document.body.style.overflow = '';
  }

  if (hamburgerBtn && drawer) {
    hamburgerBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    // Close when clicking any nav link
    const mobileLinks = drawer.querySelectorAll('.mobile-nav-item a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // 5. Animated Number Counters
  const counters = document.querySelectorAll('.counter-value, .feature-counter');

  const countObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
        const counter = entry.target;
        counter.classList.add('counted');
        const target = parseInt(counter.getAttribute('data-target') || counter.innerText.replace(/[^0-9]/g, ''));
        const suffix = counter.getAttribute('data-suffix') || '';
        if (!isNaN(target)) {
          let start = 0;
          const duration = 2000;
          const stepTime = Math.abs(Math.floor(duration / target)) || 10;
          const timer = setInterval(() => {
            start += Math.ceil(target / 80);
            if (start >= target) {
              counter.innerHTML = `<span class="counter-num">${target}</span><span class="counter-suffix">${suffix}</span>`;
              clearInterval(timer);
            } else {
              counter.innerHTML = `<span class="counter-num">${start}</span><span class="counter-suffix">${suffix}</span>`;
            }
          }, stepTime);
        }
        observer.unobserve(counter);
      }
    });
  }, { threshold: 0.2 });

  counters.forEach(counter => countObserver.observe(counter));

  // 6. Craft Combine Style (craftcombine.org) Scroll-Triggered Text Animation System
  function initCraftCombineTextAnimations() {
    // Select all target titles across the website (including hero slider titles)
    const targetHeadings = document.querySelectorAll(
      '.cc-text-reveal, .main-title, .split-ref-title, .split-title, .who-title, .feature-title, .section-header .main-title, .slide-title'
    );

    targetHeadings.forEach(el => {
      if (el.dataset.ccSplit) return;
      el.dataset.ccSplit = 'true';
      el.classList.add('cc-text-reveal');

      const originalText = el.textContent.replace(/\s+/g, ' ').trim();
      if (!el.getAttribute('aria-label')) {
        el.setAttribute('aria-label', originalText);
      }

      const childNodes = Array.from(el.childNodes);
      el.innerHTML = '';
      let wordIndex = 0;
      const isHeroSlide = !!el.closest('.hero-slider-section');
      const baseDelay = isHeroSlide ? 0.12 : 0;

      childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          const words = node.textContent.split(/\s+/).filter(Boolean);
          words.forEach((word) => {
            const mask = document.createElement('span');
            mask.className = 'cc-word-mask';
            mask.setAttribute('aria-hidden', 'true');

            const wordSpan = document.createElement('span');
            wordSpan.className = 'cc-word';
            wordSpan.textContent = word;
            // Craft Combine stagger delay per word: 0.065s
            const delay = (baseDelay + wordIndex * 0.065).toFixed(3);
            wordSpan.style.setProperty('--cc-delay', `${delay}s`);
            wordIndex++;

            mask.appendChild(wordSpan);
            el.appendChild(mask);
            el.appendChild(document.createTextNode(' '));
          });
        } else if (node.nodeName === 'BR') {
          el.appendChild(document.createElement('br'));
        } else {
          const words = node.textContent.split(/\s+/).filter(Boolean);
          words.forEach((word) => {
            const mask = document.createElement('span');
            mask.className = 'cc-word-mask';
            mask.setAttribute('aria-hidden', 'true');

            const clone = node.cloneNode(false);
            clone.className = (node.className ? node.className + ' ' : '') + 'cc-word';
            clone.textContent = word;
            const delay = (baseDelay + wordIndex * 0.065).toFixed(3);
            clone.style.setProperty('--cc-delay', `${delay}s`);
            wordIndex++;

            mask.appendChild(clone);
            el.appendChild(mask);
            el.appendChild(document.createTextNode(' '));
          });
        }
      });
    });

    // Subtitles, badges, and kickers receive smooth spring fade-up
    const fadeTargets = document.querySelectorAll(
      '.sub-title, .split-sub-title, .split-pill, .clients-badge, .projects-sub-badge, .cc-fade-reveal, .why-sub-badge, .why-main-title, .why-script-flourish, .hero-slider-section .slide-badge, .hero-slider-section .slide-text, .hero-slider-section .slide-actions'
    );
    fadeTargets.forEach(el => {
      el.classList.add('cc-fade-reveal');
      if (el.classList.contains('slide-badge') || el.classList.contains('why-sub-badge') || el.classList.contains('process-sub-badge')) {
        el.style.setProperty('--cc-delay', '0.05s');
      } else if (el.classList.contains('why-main-title') || el.classList.contains('process-main-title')) {
        el.style.setProperty('--cc-delay', '0.18s');
      } else if (el.classList.contains('why-script-flourish')) {
        el.style.setProperty('--cc-delay', '0.32s');
      } else if (el.classList.contains('slide-text')) {
        el.style.setProperty('--cc-delay', '0.36s');
      } else if (el.classList.contains('slide-actions')) {
        el.style.setProperty('--cc-delay', '0.50s');
      }
    });

    // IntersectionObserver triggers animation on scroll
    const scrollObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        // Exclude elements inside hero slides (controlled by banner slider)
        if (entry.target.closest('.hero-slider-section')) return;

        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.cc-text-reveal, .cc-fade-reveal').forEach(el => {
      if (!el.closest('.hero-slider-section')) {
        scrollObserver.observe(el);
      }
    });
  }

  // 8. Testimonials Interactive Slider (Touch, Arrows, Dynamic Dots & Auto-Play)
  function initTestimonialSlider() {
    const track = document.getElementById('testiTrack');
    const dotsContainer = document.getElementById('testiDots');
    const prevBtn = document.querySelector('.testi-prev');
    const nextBtn = document.querySelector('.testi-next');
    if (!track) return;

    const cards = track.querySelectorAll('.testimonial-card');
    if (cards.length === 0) return;

    let currentIndex = 0;
    let autoInterval = null;

    function getPerView() {
      return window.innerWidth > 992 ? 2 : 1;
    }

    function getMaxIndex() {
      const perView = getPerView();
      return Math.max(0, cards.length - perView);
    }

    function renderDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      const perView = getPerView();
      const dotCount = Math.ceil(cards.length / perView);

      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('button');
        dot.className = 'testi-dot' + (i === Math.floor(currentIndex / perView) ? ' active' : '');
        dot.setAttribute('aria-label', `Go to testimonial slide ${i + 1}`);
        dot.addEventListener('click', () => {
          goToIndex(i * perView);
          restartTimer();
        });
        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      if (!dotsContainer) return;
      const perView = getPerView();
      const activeDotIndex = Math.min(
        Math.floor(currentIndex / perView),
        dotsContainer.children.length - 1
      );
      Array.from(dotsContainer.children).forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeDotIndex);
      });
    }

    function updateSlider() {
      const perView = getPerView();
      const maxIdx = getMaxIndex();
      if (currentIndex > maxIdx) currentIndex = maxIdx;
      if (currentIndex < 0) currentIndex = 0;

      const cardWidth = cards[0].offsetWidth;
      const gap = perView === 2 ? 30 : 20;
      const moveDistance = currentIndex * (cardWidth + gap);

      track.style.transform = `translateX(-${moveDistance}px)`;
      updateDots();
    }

    function goToIndex(index) {
      const maxIdx = getMaxIndex();
      if (index > maxIdx) {
        currentIndex = 0;
      } else if (index < 0) {
        currentIndex = maxIdx;
      } else {
        currentIndex = index;
      }
      updateSlider();
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const perView = getPerView();
        goToIndex(currentIndex + perView);
        restartTimer();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const perView = getPerView();
        goToIndex(currentIndex - perView);
        restartTimer();
      });
    }

    // Touch / Swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopTimer();
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      const perView = getPerView();
      if (diff > 50) {
        goToIndex(currentIndex + perView);
      } else if (diff < -50) {
        goToIndex(currentIndex - perView);
      }
      startTimer();
    }, { passive: true });

    function startTimer() {
      stopTimer();
      autoInterval = setInterval(() => {
        const perView = getPerView();
        goToIndex(currentIndex + perView);
      }, 5500);
    }

    function stopTimer() {
      if (autoInterval) clearInterval(autoInterval);
    }

    function restartTimer() {
      stopTimer();
      startTimer();
    }

    const sliderWrapper = track.closest('.testimonials-slider-container');
    if (sliderWrapper) {
      sliderWrapper.addEventListener('mouseenter', stopTimer);
      sliderWrapper.addEventListener('mouseleave', startTimer);
    }

    window.addEventListener('resize', () => {
      renderDots();
      updateSlider();
    });

    renderDots();
    updateSlider();
    startTimer();
  }

  initTestimonialSlider();

  // 9. Project Cards Interactive Touch / Click Toggle Support
  const projectCards = document.querySelectorAll('.project-card-item');
  if (projectCards.length > 0) {
    projectCards.forEach(card => {
      card.addEventListener('click', (e) => {
        // If clicking on an anchor tag, let the standard link behavior occur
        if (e.target.closest('a')) return;

        const wasActive = card.classList.contains('is-active');
        projectCards.forEach(c => c.classList.remove('is-active'));
        if (!wasActive) {
          card.classList.add('is-active');
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.project-card-item')) {
        projectCards.forEach(c => c.classList.remove('is-active'));
      }
    });
  }

  // 10. Cascading Parent Category -> Child Service Dropdowns
  const SERVICE_CATALOG = {
    building_repair_painting: [
      { value: 'building-repairing-painting', label: 'All Building Repairing & Painting' },
      { value: 'structural-masonry-crack-repair', label: 'Structural Plaster & Masonry Crack Repair' },
      { value: 'exterior-building-painting', label: 'Exterior Building Painting & Facades' },
      { value: 'surface-prep-waterproofing', label: 'Damp Proofing & Roof Waterproofing' },
      { value: 'commercial-facade-coatings', label: 'Commercial & Industrial Repainting' }
    ],
    factory_shade: [
      { value: 'factory-shade', label: 'All Factory Shade & Shed Solutions' },
      { value: 'industrial-steel-truss-sheds', label: 'Industrial Steel Truss & Factory Sheds' },
      { value: 'warehouse-roofing-cladding', label: 'Insulated Metal Roofing & Wall Cladding' },
      { value: 'loading-bay-carport-canopies', label: 'Loading Bay, Veranda & Patio Canopies' },
      { value: 'carports-awnings-canopies', label: 'Driveway Carports & Outdoor Shade Covers' }
    ],
    land_boundaries: [
      { value: 'land-boundaries', label: 'All Land Boundaries & Fencing' },
      { value: 'perimeter-boundary-walls', label: 'Brick, Block & Precast Boundary Walls' },
      { value: 'timber-composite-fencing', label: 'Timber & Composite Privacy Fencing' },
      { value: 'metal-security-fencing', label: 'Metal Security Fencing & Gates' },
      { value: 'plot-demarcation-retaining-walls', label: 'Plot Demarcation & Retaining Walls' }
    ],
    colours: [
      { value: 'commercial-residential-colours', label: 'All Commercial & Residential Colours' },
      { value: 'interior-painting-decorating', label: 'Residential Interior Colour Schemes' },
      { value: 'commercial-office-retail-colours', label: 'Commercial Office & Retail Brand Colours' },
      { value: 'texture-feature-wall-finishes', label: 'Texture, Limewash & Feature Wall Colours' },
      { value: 'woodwork-trim-varnishing', label: 'Doors, Woodwork & Trim Colour Enamels' }
    ],
    flooring_tiles: [
      { value: 'flooring-tiles', label: 'All Commercial & Residential Flooring Tiles' },
      { value: 'residential-porcelain-marble-tiles', label: 'Residential Floor & Bathroom Tiles' },
      { value: 'commercial-heavy-duty-tiles', label: 'Commercial Showroom & Office Tiling' },
      { value: 'carpentry-flooring-tiling', label: 'Hardwood, LVT & Parking/Outdoor Tiles' },
      { value: 'kitchen-bathroom-remodeling', label: 'Kitchen, Wet-Area & Wall Tiling' }
    ],
    other: [
      { value: 'general-enquiry', label: 'General Multi-Service Enquiry' },
      { value: 'custom-site-survey', label: 'Free On-Site Measurement & Quote' }
    ]
  };

  function syncChildServiceSelect(parentSelect) {
    const targetId = parentSelect.getAttribute('data-child-service');
    const childSelect = targetId ? document.getElementById(targetId) : null;
    if (!childSelect) return;

    const category = parentSelect.value;
    const services = SERVICE_CATALOG[category] || [];
    const idleLabel = childSelect.getAttribute('data-placeholder-idle') || 'Select Service (Choose category first)';
    const activeLabel = childSelect.getAttribute('data-placeholder-active') || 'Select Specific Service';

    childSelect.innerHTML = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.textContent = services.length ? activeLabel : idleLabel;
    childSelect.appendChild(placeholder);

    services.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.value;
      opt.textContent = item.label;
      childSelect.appendChild(opt);
    });

    childSelect.disabled = services.length === 0;
  }

  const categorySelects = document.querySelectorAll('[data-child-service]');
  categorySelects.forEach(parentSelect => {
    syncChildServiceSelect(parentSelect);
    parentSelect.addEventListener('change', () => syncChildServiceSelect(parentSelect));
  });

  // Quick Booking Form Interactive Handling
  const bookingForm = document.getElementById('quickBookingForm');
  const bookingSuccessBox = document.getElementById('bookingSuccessBox');
  const bookingResetBtn = document.getElementById('bookingResetBtn');

  if (bookingForm && bookingSuccessBox) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = bookingForm.querySelector('.booking-submit-btn, .bb-submit-btn');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.innerHTML = '<span>Processing...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        bookingForm.style.display = 'none';
        bookingSuccessBox.style.display = 'block';
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      }, 700);
    });

    if (bookingResetBtn) {
      bookingResetBtn.addEventListener('click', () => {
        bookingForm.reset();
        const bookingCat = bookingForm.querySelector('[data-child-service]');
        if (bookingCat) syncChildServiceSelect(bookingCat);
        bookingSuccessBox.style.display = 'none';
        bookingForm.style.display = 'flex';
      });
    }
  }

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const subject = `Project quote enquiry from ${formData.get('name')}`;
      const body = [
        `Name: ${formData.get('name')}`,
        `Email: ${formData.get('email')}`,
        `Phone: ${formData.get('phone') || 'Not provided'}`,
        `Category: ${formData.get('category') || 'Not specified'}`,
        `Service: ${formData.get('service') || 'Not specified'}`,
        '',
        'Project details:',
        formData.get('message')
      ].join('\n');
      const mailto = `mailto:cunstrukt@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const status = document.getElementById('contactFormStatus');

      if (status) {
        status.textContent = 'Your email app should open with your enquiry. Please send the email to complete your request.';
        status.classList.add('is-visible');
      }

      window.location.href = mailto;
    });
  }

  const galleryFilters = document.querySelectorAll('[data-gallery-filter]');
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-category]'));
  const galleryGrid = document.getElementById('galleryGrid');
  const galleryCountStatus = document.getElementById('galleryCountStatus');

  function applyGalleryFilter(selectedCategory) {
    let visibleCount = 0;

    galleryFilters.forEach((filterButton) => {
      const isActive = filterButton.getAttribute('data-gallery-filter') === selectedCategory;
      filterButton.classList.toggle('is-active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });

    galleryItems.forEach((item) => {
      const matchesCategory = selectedCategory === 'all' ||
        item.getAttribute('data-gallery-category') === selectedCategory;
      item.hidden = !matchesCategory;
      if (matchesCategory) visibleCount++;
    });

    if (galleryGrid) {
      galleryGrid.classList.toggle('is-filtered', selectedCategory !== 'all');
    }
    if (galleryCountStatus) {
      galleryCountStatus.textContent = `Showing ${visibleCount} of ${galleryItems.length} highlights`;
    }
  }

  if (galleryFilters.length > 0 && galleryItems.length > 0) {
    galleryFilters.forEach((button) => {
      button.addEventListener('click', () => {
        applyGalleryFilter(button.getAttribute('data-gallery-filter'));
      });
    });

    document.querySelectorAll('[data-gallery-jump]').forEach((jumpBtn) => {
      jumpBtn.addEventListener('click', () => {
        const targetCategory = jumpBtn.getAttribute('data-gallery-jump');
        applyGalleryFilter(targetCategory);
        const toolbar = document.getElementById('galleryToolbar') || galleryGrid;
        if (toolbar) toolbar.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // Gallery Interactive Lightbox Preview
  const lightbox = document.getElementById('galleryLightbox');
  if (lightbox && galleryItems.length > 0) {
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCategory = document.getElementById('lightboxCategory');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxDesc = document.getElementById('lightboxDesc');
    const lightboxServiceLink = document.getElementById('lightboxServiceLink');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const closeTargets = lightbox.querySelectorAll('[data-lightbox-close]');
    let currentVisibleItems = [];
    let currentLightboxIndex = 0;

    function renderLightbox(index) {
      if (!currentVisibleItems.length) return;
      currentLightboxIndex = (index + currentVisibleItems.length) % currentVisibleItems.length;
      const item = currentVisibleItems[currentLightboxIndex];
      const img = item.querySelector('img');
      if (img && lightboxImg) {
        lightboxImg.src = img.getAttribute('src') || '';
        lightboxImg.alt = img.getAttribute('alt') || 'Project showcase preview';
      }
      if (lightboxCategory) lightboxCategory.textContent = item.getAttribute('data-gallery-label') || 'Property Service';
      if (lightboxCounter) lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${currentVisibleItems.length}`;
      if (lightboxTitle) lightboxTitle.textContent = item.getAttribute('data-gallery-title') || '';
      if (lightboxDesc) lightboxDesc.textContent = item.getAttribute('data-gallery-desc') || '';
      if (lightboxServiceLink) lightboxServiceLink.setAttribute('href', item.getAttribute('href') || 'index.html#services');
    }

    function openLightbox(clickedItem) {
      currentVisibleItems = galleryItems.filter(el => !el.hidden);
      const startIndex = Math.max(0, currentVisibleItems.indexOf(clickedItem));
      renderLightbox(startIndex);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
    }

    galleryItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openLightbox(item);
      });
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => renderLightbox(currentLightboxIndex - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => renderLightbox(currentLightboxIndex + 1));
    }
    closeTargets.forEach((btn) => btn.addEventListener('click', closeLightbox));

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(currentLightboxIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentLightboxIndex + 1);
    });
  }

  // 11. Why Choose Us Interactive Tabs (Mission / Vision / Philosophy) - Auto-Cycling Tabs
  const whyTabs = document.querySelectorAll('.why-tab-btn');
  const whyPanels = document.querySelectorAll('.why-tab-panel');
  const whyTabsNav = document.querySelector('.why-tabs-nav');
  const whySection = document.getElementById('why');

  if (whyTabs.length > 0 && whyPanels.length > 0) {
    let currentTabIndex = 0;
    let autoTabTimer = null;
    const AUTO_INTERVAL = 3000; // Auto click / switch to next tab every 3 seconds in continuous loop

    function activateTab(index) {
      currentTabIndex = index;
      const activeTab = whyTabs[currentTabIndex];
      const targetId = activeTab.getAttribute('data-tab');
      if (!targetId) return;

      // Deactivate all tabs & update ARIA
      whyTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });

      // Hide all panels
      whyPanels.forEach(p => {
        p.classList.remove('active');
      });

      // Activate target tab
      activeTab.classList.add('active');
      activeTab.setAttribute('aria-selected', 'true');

      // Reveal corresponding panel
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    }

    function startAutoTab() {
      stopAutoTab();
      autoTabTimer = setInterval(() => {
        const nextIndex = (currentTabIndex + 1) % whyTabs.length;
        activateTab(nextIndex);
      }, AUTO_INTERVAL);
    }

    function stopAutoTab() {
      if (autoTabTimer) {
        clearInterval(autoTabTimer);
        autoTabTimer = null;
      }
    }

    // Attach click listeners to manual tab buttons
    whyTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateTab(index);
        // Reset timer on user manual interaction
        startAutoTab();
      });
    });

    // Pause auto-rotation when user hovers over tabs or panels, resume on mouse leave
    const pauseContainers = [whyTabsNav, document.querySelector('.why-tab-panels-wrapper')].filter(Boolean);
    pauseContainers.forEach(container => {
      container.addEventListener('mouseenter', stopAutoTab);
      container.addEventListener('mouseleave', startAutoTab);
      container.addEventListener('touchstart', stopAutoTab, { passive: true });
    });

    // Start auto tab rotation
    startAutoTab();
  }

  // 12. Blog V2 Category Filter & Interactive Full-Article Reader Modal
  const blogFilterBtns = document.querySelectorAll('[data-blog-filter]');
  const blogCards = Array.from(document.querySelectorAll('[data-blog-category]'));
  const blogCountStatus = document.getElementById('blogCountStatus');
  const blogReaderModal = document.getElementById('blogReaderModal');

  if (blogFilterBtns.length > 0 && blogCards.length > 0) {
    blogFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-blog-filter');
        let visible = 0;
        blogFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        blogCards.forEach((card) => {
          const match = cat === 'all' || card.getAttribute('data-blog-category') === cat;
          card.hidden = !match;
          if (match) visible++;
        });
        if (blogCountStatus) {
          blogCountStatus.textContent = `Showing ${visible} of ${blogCards.length} guides`;
        }
      });
    });
  }

  if (blogReaderModal) {
    const readerImg = document.getElementById('blogReaderImg');
    const readerCat = document.getElementById('blogReaderCat');
    const readerDate = document.getElementById('blogReaderDate');
    const readerReadTime = document.getElementById('blogReaderTime');
    const readerTitle = document.getElementById('blogReaderTitle');
    const readerContent = document.getElementById('blogReaderContent');
    const readerServiceLink = document.getElementById('blogReaderServiceLink');
    const closeBtns = blogReaderModal.querySelectorAll('[data-blog-close]');

    function openBlogArticle(articleId) {
      const card = document.getElementById(articleId);
      if (!card) return;
      const template = card.querySelector('.blog-v2-full-template');
      const img = card.querySelector('.blog-v2-card-media img');
      if (readerImg && img) {
        readerImg.src = img.getAttribute('src') || '';
        readerImg.alt = img.getAttribute('alt') || '';
      }
      if (readerCat) readerCat.textContent = card.getAttribute('data-blog-label') || 'Guide';
      if (readerDate) readerDate.textContent = card.getAttribute('data-blog-date') || '';
      if (readerReadTime) readerReadTime.textContent = card.getAttribute('data-blog-time') || '';
      if (readerTitle) readerTitle.textContent = card.getAttribute('data-blog-title') || '';
      if (readerContent && template) readerContent.innerHTML = template.innerHTML;
      if (readerServiceLink) {
        readerServiceLink.setAttribute('href', card.getAttribute('data-blog-service-href') || 'index.html#services');
        readerServiceLink.querySelector('span').textContent = card.getAttribute('data-blog-service-label') || 'Explore Service';
      }
      blogReaderModal.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function closeBlogArticle() {
      blogReaderModal.hidden = true;
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-open-article]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const id = trigger.getAttribute('data-open-article');
        if (id) openBlogArticle(id);
      });
    });

    closeBtns.forEach((b) => b.addEventListener('click', closeBlogArticle));
    document.addEventListener('keydown', (e) => {
      if (!blogReaderModal.hidden && e.key === 'Escape') closeBlogArticle();
    });

    // Support direct hash links from homepage (e.g., blog.html#planning-home-renovation)
    if (window.location.hash) {
      const hashId = window.location.hash.slice(1);
      if (document.getElementById(hashId)) {
        setTimeout(() => openBlogArticle(hashId), 200);
      }
    }
  }

  // 16. Smooth 3-Card Services Slider with Scroll-Linked Glide & Controls
  const servicesSection = document.getElementById('services');
  const servicesTrack = document.getElementById('servicesTrack');
  if (servicesSection && servicesTrack) {
    const cards = Array.from(servicesTrack.querySelectorAll('.service-card-item'));
    const prevBtn = document.getElementById('servicesPrev');
    const nextBtn = document.getElementById('servicesNext');
    const dotsWrap = document.getElementById('servicesDots');

    let currentIndex = 0;
    let currentX = 0;
    let targetX = 0;
    let manualOverride = false;
    let isHovered = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragBaseX = 0;
    let didDrag = false;
    let scrollSnapTimer = null;
    let autoPlayTimer = null;
    let isInViewport = false;
    let rafId = null;

    function getPerView() {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 992) return 2;
      return 3;
    }

    function getStepWidth() {
      if (!cards.length) return 0;
      const gap = parseFloat(window.getComputedStyle(servicesTrack).gap) || 28;
      return cards[0].getBoundingClientRect().width + gap;
    }

    function getMaxIndex() {
      return Math.max(0, cards.length - getPerView());
    }

    function getMaxTranslate() {
      return getMaxIndex() * getStepWidth();
    }

    function renderDots() {
      if (!dotsWrap) return;
      const totalPositions = getMaxIndex() + 1;
      dotsWrap.innerHTML = '';
      for (let i = 0; i < totalPositions; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'services-dot' + (i === currentIndex ? ' is-active' : '');
        dot.setAttribute('aria-label', `Show service group ${i + 1}`);
        dot.setAttribute('aria-pressed', i === currentIndex ? 'true' : 'false');
        dot.addEventListener('click', () => {
          manualOverride = true;
          goToServiceIndex(i);
          restartAutoPlay();
        });
        dotsWrap.appendChild(dot);
      }
    }

    function updateActiveDot() {
      if (!dotsWrap) return;
      const dots = dotsWrap.querySelectorAll('.services-dot');
      dots.forEach((dot, i) => {
        const active = i === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function ensureRaf() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    }

    function tick() {
      const diff = targetX - currentX;
      if (isDragging) {
        currentX = targetX;
      } else if (Math.abs(diff) < 0.35) {
        currentX = targetX;
      } else {
        currentX += diff * 0.14;
      }
      servicesTrack.style.transform = `translate3d(-${currentX.toFixed(2)}px, 0, 0)`;

      if (Math.abs(targetX - currentX) >= 0.35 || isDragging) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function goToServiceIndex(idx) {
      const maxIdx = getMaxIndex();
      if (idx > maxIdx) {
        currentIndex = 0;
      } else if (idx < 0) {
        currentIndex = maxIdx;
      } else {
        currentIndex = idx;
      }
      targetX = currentIndex * getStepWidth();
      updateActiveDot();
      ensureRaf();
    }

    function syncScrollGlide() {
      const rect = servicesSection.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const outOfView = rect.bottom < -60 || rect.top > vh + 60;
      if (outOfView) {
        manualOverride = false;
        return;
      }
      if (manualOverride || isDragging || isHovered) return;

      const startY = vh * 0.78;
      const span = Math.max(260, rect.height * 0.72);
      const rawProgress = (startY - rect.top) / span;
      const progress = Math.max(0, Math.min(1, rawProgress));
      const maxTx = getMaxTranslate();

      targetX = progress * maxTx;
      const step = getStepWidth();
      if (step > 0) {
        currentIndex = Math.max(0, Math.min(getMaxIndex(), Math.round(targetX / step)));
        updateActiveDot();
      }
      ensureRaf();

      if (scrollSnapTimer) clearTimeout(scrollSnapTimer);
      scrollSnapTimer = setTimeout(() => {
        if (!manualOverride && !isDragging && step > 0) {
          goToServiceIndex(Math.round(targetX / step));
        }
      }, 220);
    }

    function startAutoPlay() {
      stopAutoPlay();
      autoPlayTimer = setInterval(() => {
        if (isInViewport && !isHovered && !isDragging) {
          goToServiceIndex(currentIndex + 1);
        }
      }, 4200);
    }

    function stopAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }

    function restartAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        manualOverride = true;
        goToServiceIndex(currentIndex - 1);
        restartAutoPlay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        manualOverride = true;
        goToServiceIndex(currentIndex + 1);
        restartAutoPlay();
      });
    }

    servicesSection.addEventListener('mouseenter', () => { isHovered = true; });
    servicesSection.addEventListener('mouseleave', () => { isHovered = false; });

    // Touch / pointer swipe support
    servicesTrack.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      didDrag = false;
      dragStartX = e.clientX;
      dragBaseX = currentX;
      stopAutoPlay();
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const delta = dragStartX - e.clientX;
      if (Math.abs(delta) > 8) didDrag = true;
      targetX = Math.max(0, Math.min(getMaxTranslate(), dragBaseX + delta));
      ensureRaf();
    });

    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (didDrag) {
        manualOverride = true;
        const delta = dragStartX - e.clientX;
        const step = getStepWidth();
        if (Math.abs(delta) > 45) {
          goToServiceIndex(delta > 0 ? currentIndex + 1 : currentIndex - 1);
        } else if (step > 0) {
          goToServiceIndex(Math.round(targetX / step));
        }
      }
      startAutoPlay();
    });

    servicesTrack.addEventListener('click', (e) => {
      if (didDrag) {
        e.preventDefault();
        didDrag = false;
      }
    }, true);

    // Trackpad horizontal scroll support
    servicesTrack.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
        e.preventDefault();
        manualOverride = true;
        targetX = Math.max(0, Math.min(getMaxTranslate(), targetX + e.deltaX));
        const step = getStepWidth();
        if (step > 0) {
          currentIndex = Math.max(0, Math.min(getMaxIndex(), Math.round(targetX / step)));
          updateActiveDot();
        }
        ensureRaf();
        restartAutoPlay();
      }
    }, { passive: false });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isInViewport = entry.isIntersecting;
        });
      }, { threshold: 0.15 });
      obs.observe(servicesSection);
    } else {
      isInViewport = true;
    }

    window.addEventListener('scroll', syncScrollGlide, { passive: true });
    window.addEventListener('resize', () => {
      const maxIdx = getMaxIndex();
      if (currentIndex > maxIdx) currentIndex = maxIdx;
      renderDots();
      targetX = currentIndex * getStepWidth();
      currentX = targetX;
      servicesTrack.style.transform = `translate3d(-${currentX.toFixed(2)}px, 0, 0)`;
    });

    renderDots();
    startAutoPlay();
  }
});
