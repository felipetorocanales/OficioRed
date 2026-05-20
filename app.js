// OficioRed - Controlador Principal de la Aplicación

document.addEventListener("DOMContentLoaded", () => {
  // --- ELEMENTOS DEL DOM ---
  const views = {
    landing: document.getElementById("landing-view"),
    search: document.getElementById("search-view"),
    clientDash: document.getElementById("client-dashboard"),
    profDash: document.getElementById("professional-dashboard")
  };

  const navLinks = {
    home: document.getElementById("nav-home-btn"),
    search: document.getElementById("nav-search-btn"),
    logo: document.getElementById("nav-logo-btn")
  };

  const authModal = document.getElementById("auth-modal");
  const profDetailModal = document.getElementById("prof-detail-modal");
  const bookingModal = document.getElementById("booking-modal");
  const reviewModal = document.getElementById("review-modal");

  // --- ESTADO LOCAL DE LA APLICACIÓN ---
  let activeView = "landing";
  let activeUser = null;
  let selectedProfessional = null;
  
  // Estado para el modal de reserva
  let bookingState = {
    step: 1,
    date: null, // "YYYY-MM-DD"
    time: null, // "HH:MM"
    description: "",
    baseRate: 0,
    fee: 0,
    total: 0
  };

  // Mapeo de Categorías a Iconos Lucide
  const categoryIcons = {
    gasfiter: "droplet",
    contador: "file-text",
    cerrajero: "key",
    vendedor_autos: "car",
    administrador: "home",
    electricista: "bolt"
  };

  const categoryNames = {
    gasfiter: "Gasfitería",
    contador: "Contabilidad",
    cerrajero: "Cerrajería",
    vendedor_autos: "Asesoría Automotriz",
    administrador: "Administración",
    electricista: "Electricidad"
  };

  // --- INICIALIZACIÓN ---
  function init() {
    activeUser = window.OficioRedData.getCurrentUser();
    updateNavbar();
    renderLandingCategories();
    renderFeaturedProfessionals();
    setupEventListeners();
    
    // Verificar si hay sesión activa para enrutar inicialmente
    if (activeUser) {
      if (activeUser.role === "professional") {
        navigateTo("profDash");
      } else {
        navigateTo("landing");
      }
    } else {
      navigateTo("landing");
    }

    // Inicializar iconos de Lucide cargados por CDN
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // --- ENRUTADOR SIMPLE (SPA) ---
  function navigateTo(viewName) {
    // Apagar todas las vistas
    Object.keys(views).forEach(key => {
      views[key].classList.remove("active");
    });
    
    // Encender la vista requerida
    if (views[viewName]) {
      views[viewName].classList.add("active");
      activeView = viewName;
    }

    // Actualizar estados del navbar
    navLinks.home.classList.remove("active");
    navLinks.search.classList.remove("active");
    
    if (viewName === "landing") navLinks.home.classList.add("active");
    if (viewName === "search") navLinks.search.classList.add("active");

    // Ejecutar renderizados específicos según vista
    if (viewName === "search") {
      renderSearchResults();
    } else if (viewName === "clientDash") {
      renderClientDashboard();
    } else if (viewName === "profDash") {
      renderProfessionalDashboard();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // --- RENDERIZACIÓN DE COMPONENTES ---

  // 1. Categorías en la Landing Page
  function renderLandingCategories() {
    const container = document.getElementById("categories-container");
    if (!container) return;

    container.innerHTML = "";
    Object.keys(categoryNames).forEach(catKey => {
      const card = document.createElement("div");
      card.className = "category-card";
      card.innerHTML = `
        <div class="category-icon">
          <i data-lucide="${categoryIcons[catKey] || 'briefcase'}"></i>
        </div>
        <h3>${categoryNames[catKey]}</h3>
      `;
      card.addEventListener("click", () => {
        // Redirigir a buscador con la categoría seleccionada
        document.getElementById("filter-category").value = catKey;
        navigateTo("search");
      });
      container.appendChild(card);
    });
  }

  // 2. Profesionales Destacados en la Landing
  function renderFeaturedProfessionals() {
    const container = document.getElementById("featured-professionals-container");
    if (!container) return;

    container.innerHTML = "";
    const featured = window.OficioRedData.getProfessionals().filter(p => p.featured);

    featured.forEach(prof => {
      const card = createProfessionalCard(prof);
      container.appendChild(card);
    });
  }

  // Crear tarjeta de profesional (reutilizable)
  function createProfessionalCard(prof) {
    const div = document.createElement("div");
    div.className = "prof-card";
    
    div.innerHTML = `
      <div class="prof-header">
        <img src="${prof.avatar}" alt="${prof.name}" class="prof-avatar">
        <div class="prof-info">
          <h3>${prof.name}</h3>
          <span class="prof-tag">${prof.categoryName}</span>
        </div>
      </div>
      <div class="prof-body">
        <div class="prof-title">${prof.title}</div>
        <p class="prof-desc">${prof.description}</p>
        <div class="prof-meta">
          <div class="prof-rating">
            <i data-lucide="star"></i>
            <span>${prof.rating.toFixed(1)} (${prof.reviewCount} obs)</span>
          </div>
          <div class="prof-price">
            $${prof.pricePerHour.toLocaleString('clp')}<span>/hr</span>
          </div>
        </div>
        <div style="font-size:0.8rem; color:var(--text-muted); margin-top:0.75rem; display:flex; align-items:center; gap:0.25rem;">
          <i data-lucide="map-pin" style="width:14px; height:14px;"></i> ${prof.location}
        </div>
      </div>
      <div class="prof-footer">
        <button class="btn btn-primary btn-sm btn-view-profile" style="width: 100%;">
          Ver Perfil & Agendar
        </button>
      </div>
    `;

    // Asignar evento al botón "Ver Perfil & Agendar"
    div.querySelector(".btn-view-profile").addEventListener("click", () => {
      openProfessionalProfile(prof.id);
    });

    return div;
  }

  // 3. Renderizar Resultados del Buscador
  function renderSearchResults() {
    const grid = document.getElementById("search-results-grid");
    const countText = document.getElementById("search-count");
    if (!grid) return;

    grid.innerHTML = "";

    // Obtener filtros actuales
    const query = document.getElementById("filter-search").value.toLowerCase();
    const category = document.getElementById("filter-category").value;
    const location = document.getElementById("filter-location").value;
    
    // Rating mínimo
    const ratingEl = document.querySelector('input[name="filter-rating"]:checked');
    const minRating = ratingEl ? parseFloat(ratingEl.value) : 0;

    // Filtrar profesionales
    const filtered = window.OficioRedData.getProfessionals().filter(p => {
      const matchQuery = !query || p.name.toLowerCase().includes(query) || p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query);
      const matchCategory = !category || p.category === category;
      const matchLocation = !location || p.location === location;
      const matchRating = p.rating >= minRating;
      
      return matchQuery && matchCategory && matchLocation && matchRating;
    });

    countText.innerText = `${filtered.length} profesionales disponibles en la red`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <i data-lucide="search-x"></i>
          <h3>No encontramos profesionales</h3>
          <p>Intenta quitando algunos filtros o cambiando los términos de búsqueda.</p>
        </div>
      `;
    } else {
      filtered.forEach(prof => {
        grid.appendChild(createProfessionalCard(prof));
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  // --- DETALLE DEL PERFIL PÚBLICO DEL PROFESIONAL ---
  function openProfessionalProfile(profId) {
    const profs = window.OficioRedData.getProfessionals();
    const prof = profs.find(p => p.id === profId);
    if (!prof) return;

    selectedProfessional = prof;
    const modalBody = document.getElementById("prof-detail-body");

    // Construir lista de reseñas
    let reviewsHtml = `<p style="color:var(--text-muted); font-style:italic;">Aún no tiene valoraciones escritas. ¡Sé el primero en contratar y dejar tu recomendación!</p>`;
    if (prof.reviews && prof.reviews.length > 0) {
      reviewsHtml = prof.reviews.map(r => `
        <div class="review-item">
          <div class="review-header">
            <span class="review-author">${r.name}</span>
            <span class="review-stars">
              ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
            </span>
          </div>
          <p style="font-size: 0.9rem; color: #334155;">"${r.comment}"</p>
          <div style="font-size: 0.75rem; color: var(--text-muted); text-align: right; margin-top:0.25rem;">
            ${r.date}
          </div>
        </div>
      `).join("");
    }

    modalBody.innerHTML = `
      <div class="prof-detail-hero">
        <img src="${prof.avatar}" alt="${prof.name}">
        <div>
          <h2 style="font-size: 1.5rem; margin-bottom:0.25rem;">${prof.name}</h2>
          <span class="prof-tag" style="font-size:0.85rem; padding: 0.25rem 0.65rem;">${prof.categoryName}</span>
          <div class="prof-rating" style="margin-top: 0.5rem; font-size:1rem;">
            <i data-lucide="star"></i>
            <strong>${prof.rating.toFixed(1)}</strong> <span>(${prof.reviewCount} valoraciones de vecinos)</span>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 1.5rem;">
        <h4 style="margin-bottom: 0.5rem;">Sobre mí</h4>
        <p style="font-size: 0.95rem; color: #334155; line-height: 1.5;">${prof.description}</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; background-color: var(--bg-main); padding: 1rem; border-radius: var(--radius-md); border:1px solid var(--border);">
        <div>
          <strong style="font-size:0.8rem; color:var(--text-muted); display:block;">EXPERIENCIA</strong>
          <span style="font-size:0.9rem; font-weight:600;">${prof.experience}</span>
        </div>
        <div>
          <strong style="font-size:0.8rem; color:var(--text-muted); display:block;">VALOR HORA VISITA</strong>
          <span style="font-size:1.1rem; font-weight:800; color:var(--primary);">$${prof.pricePerHour.toLocaleString('clp')} CLP</span>
        </div>
        <div>
          <strong style="font-size:0.8rem; color:var(--text-muted); display:block;">UBICACIÓN</strong>
          <span style="font-size:0.9rem; font-weight:600;"><i data-lucide="map-pin" style="width:14px; height:14px; display:inline-block; vertical-align:middle;"></i> ${prof.location}</span>
        </div>
        <div>
          <strong style="font-size:0.8rem; color:var(--text-muted); display:block;">CONTRATACIONES EXITOSAS</strong>
          <span style="font-size:0.9rem; font-weight:600;">${prof.reviewCount + 4} servicios</span>
        </div>
      </div>

      <button class="btn btn-primary" id="btn-trigger-booking" style="width: 100%; padding: 0.85rem; font-size:1.1rem; border-radius:var(--radius-lg);">
        <i data-lucide="calendar"></i> Agendar Visita & Pagar Seguro
      </button>

      <div style="margin-top: 2rem;">
        <h4 style="border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; margin-bottom: 1rem;">
          <i data-lucide="message-square" style="display:inline-block; vertical-align:middle; width:18px;"></i>
          El Boca a Boca de los vecinos
        </h4>
        <div class="review-list">
          ${reviewsHtml}
        </div>
      </div>
    `;

    // Evento para el botón de agendar dentro del detalle
    modalBody.querySelector("#btn-trigger-booking").addEventListener("click", () => {
      // Validar si hay usuario logueado
      if (!activeUser) {
        showToast("Debes iniciar sesión para agendar y pagar un servicio", "error");
        closeModal(profDetailModal);
        openModal(authModal);
      } else if (activeUser.role === "professional") {
        showToast("Las cuentas de profesional no pueden contratar servicios", "error");
      } else {
        closeModal(profDetailModal);
        openBookingModal(prof);
      }
    });

    openModal(profDetailModal);
    if (window.lucide) window.lucide.createIcons();
  }

  // --- MODAL DE AGENDAMIENTO CON CALENDARIO INTERACTIVO ---
  function openBookingModal(prof) {
    // Inicializar estado del agendamiento
    bookingState = {
      step: 1,
      date: null,
      time: null,
      description: "",
      baseRate: prof.pricePerHour,
      fee: Math.round(prof.pricePerHour * 0.05), // 5% fee
      total: prof.pricePerHour + Math.round(prof.pricePerHour * 0.05)
    };

    // Actualizar textos en el modal
    document.getElementById("payment-summary-prof-name").innerText = `Profesional: ${prof.name}`;
    document.getElementById("payment-summary-base-rate").innerText = `$${bookingState.baseRate.toLocaleString('clp')}`;
    document.getElementById("payment-summary-fee").innerText = `$${bookingState.fee.toLocaleString('clp')}`;
    document.getElementById("payment-summary-total").innerText = `$${bookingState.total.toLocaleString('clp')}`;

    renderCalendar();
    renderTimeSlots();
    goToBookingStep(1);
    openModal(bookingModal);
  }

  function goToBookingStep(step) {
    bookingState.step = step;
    
    // Activar/desactivar contenidos de paso
    for (let i = 1; i <= 3; i++) {
      const stepContent = document.getElementById(`booking-step-${i}`);
      const stepHeader = document.getElementById(`step-header-${i}`);
      
      stepContent.classList.remove("active");
      stepHeader.classList.remove("active");
      stepHeader.classList.remove("completed");

      if (i < step) {
        stepHeader.classList.add("completed");
      } else if (i === step) {
        stepHeader.classList.add("active");
        stepContent.classList.add("active");
      }
    }
    
    document.getElementById("booking-error-alert").style.display = "none";
  }

  // Renderizar calendario de Mayo 2026
  function renderCalendar() {
    const grid = document.getElementById("booking-calendar-grid");
    if (!grid) return;

    grid.innerHTML = "";

    // Días de la semana abreviados
    const daysOfWeek = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    daysOfWeek.forEach(d => {
      const header = document.createElement("div");
      header.className = "calendar-header-day";
      header.innerText = d;
      grid.appendChild(header);
    });

    // Mayo de 2026 empieza en un Viernes (5 espacios vacíos al inicio: Dom=0, Lun=1, Mar=2, Mié=3, Jue=4)
    const emptyDays = 5;
    for (let i = 0; i < emptyDays; i++) {
      const blank = document.createElement("div");
      grid.appendChild(blank);
    }

    // Dibujar los 31 días de Mayo 2026
    // Sabiendo que "hoy" en la simulación es el 20 de Mayo de 2026, permitiremos agendar a partir del 21 de Mayo.
    const currentSimulatedDay = 20;

    for (let day = 1; day <= 31; day++) {
      const dayEl = document.createElement("div");
      dayEl.className = "calendar-day";
      dayEl.innerText = day;

      const dateStr = `2026-05-${day.toString().padStart(2, '0')}`;

      if (day <= currentSimulatedDay) {
        dayEl.classList.add("disabled");
      } else {
        dayEl.addEventListener("click", () => {
          // Remover selección previa
          const prevSelected = grid.querySelector(".calendar-day.selected");
          if (prevSelected) prevSelected.classList.remove("selected");
          
          dayEl.classList.add("selected");
          bookingState.date = dateStr;
        });

        // Autoseleccionar si ya estaba seteado en el estado
        if (bookingState.date === dateStr) {
          dayEl.classList.add("selected");
        }
      }
      grid.appendChild(dayEl);
    }
  }

  // Renderizar bloques horarios
  function renderTimeSlots() {
    const container = document.getElementById("booking-time-slots");
    if (!container) return;

    container.innerHTML = "";
    const slots = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"];

    slots.forEach(slot => {
      const slotEl = document.createElement("div");
      slotEl.className = "time-slot";
      slotEl.innerText = slot;

      if (bookingState.time === slot) {
        slotEl.classList.add("selected");
      }

      slotEl.addEventListener("click", () => {
        const prevSelected = container.querySelector(".time-slot.selected");
        if (prevSelected) prevSelected.classList.remove("selected");

        slotEl.classList.add("selected");
        bookingState.time = slot;
      });

      container.appendChild(slotEl);
    });
  }

  // --- INTRANET CLIENTE: RENDERIZACIÓN ---
  function renderClientDashboard() {
    const tableBody = document.getElementById("client-bookings-table-body");
    const title = document.getElementById("client-dashboard-title");
    if (!tableBody) return;

    title.innerText = `Mi Panel de Cliente — ¡Hola, ${activeUser.name}!`;
    tableBody.innerHTML = "";

    const clientBookings = window.OficioRedData.getBookings().filter(b => b.clientId === activeUser.id);

    if (clientBookings.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
            <div style="display:flex; flex-direction:column; align-items:center; gap:0.5rem;">
              <i data-lucide="calendar-x" style="width:36px; height:36px;"></i>
              <span>No tienes ningún servicio contratado aún.</span>
              <a href="#" class="btn btn-primary btn-sm" id="btn-dash-find-prof" style="margin-top:0.5rem;">Buscar Profesional</a>
            </div>
          </td>
        </tr>
      `;
      const btn = document.getElementById("btn-dash-find-prof");
      if (btn) btn.addEventListener("click", () => navigateTo("search"));
    } else {
      // Ordenar por fecha decreciente
      clientBookings.sort((a, b) => b.date.localeCompare(a.date));

      clientBookings.forEach(booking => {
        // Encontrar datos del profesional para el tag de categoría
        const profs = window.OficioRedData.getProfessionals();
        const prof = profs.find(p => p.id === booking.professionalId);
        const categoryName = prof ? prof.categoryName : "Oficio";
        const phone = prof ? prof.phone : "";

        const tr = document.createElement("tr");

        // Botón de acción dinámico
        let actionBtnHtml = "";
        if (booking.status === "completed") {
          if (booking.reviewed) {
            actionBtnHtml = `<span style="color:var(--success); font-weight:600; font-size:0.8rem;"><i data-lucide="check-circle" style="width:14px; height:14px; display:inline-block; vertical-align:middle;"></i> Calificado</span>`;
          } else {
            actionBtnHtml = `<button class="btn btn-outline btn-sm btn-calificar" data-id="${booking.id}">Calificar</button>`;
          }
        } else if (booking.status === "pending") {
          actionBtnHtml = `<button class="btn btn-secondary btn-sm btn-contactar" data-phone="${phone}" data-email="${prof?.email || ''}" data-name="${booking.professionalName}">Contactar</button>`;
        } else {
          actionBtnHtml = `<span style="color:var(--text-muted); font-size:0.8rem;">Sin acciones</span>`;
        }

        tr.innerHTML = `
          <td><strong>${booking.professionalName}</strong></td>
          <td><span class="prof-tag">${categoryName}</span></td>
          <td>${formatDate(booking.date)} a las ${booking.time}</td>
          <td>$${booking.amount.toLocaleString('clp')}</td>
          <td><span class="badge-status paid">Pagado</span></td>
          <td><span class="badge-status ${booking.status}">${booking.status === 'pending' ? 'Pendiente' : 'Realizado'}</span></td>
          <td>${actionBtnHtml}</td>
        `;

        // Eventos a los botones de la fila
        const calificarBtn = tr.querySelector(".btn-calificar");
        if (calificarBtn) {
          calificarBtn.addEventListener("click", () => {
            openReviewModal(booking);
          });
        }

        const contactarBtn = tr.querySelector(".btn-contactar");
        if (contactarBtn) {
          contactarBtn.addEventListener("click", () => {
            alert(`Contacto del Profesional:\n\nNombre: ${contactarBtn.dataset.name}\nTeléfono: ${contactarBtn.dataset.phone}\nCorreo: ${contactarBtn.dataset.email}\n\nPonte en contacto para coordinar detalles de llegada.`);
          });
        }

        tableBody.appendChild(tr);
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  // --- INTRANET PROFESIONAL: RENDERIZACIÓN ---
  function renderProfessionalDashboard() {
    const profId = activeUser.professionalId;
    const profs = window.OficioRedData.getProfessionals();
    const currentProf = profs.find(p => p.id === profId);
    if (!currentProf) return;

    // Actualizar cabecera
    document.getElementById("professional-dashboard-title").innerText = `Intranet — ¡Hola, ${currentProf.name}!`;

    const allBookings = window.OficioRedData.getBookings().filter(b => b.professionalId === profId);

    // Calcular estadísticas
    // Ingresos totales = completados y pagados
    const totalEarnings = allBookings
      .filter(b => b.status === "completed" && b.paymentStatus === "paid")
      .reduce((sum, b) => sum + b.amount, 0);

    // Pagos pendientes = pendientes de realización pero pagados por cliente (en garantía)
    const pendingPayments = allBookings
      .filter(b => b.status === "pending" && b.paymentStatus === "paid")
      .reduce((sum, b) => sum + b.amount, 0);

    document.getElementById("stat-total-earnings").innerText = `$${totalEarnings.toLocaleString('clp')}`;
    document.getElementById("stat-pending-payments").innerText = `$${pendingPayments.toLocaleString('clp')}`;
    document.getElementById("stat-average-rating").innerText = currentProf.rating.toFixed(1);

    // Renderizar subtabs
    renderProfSummaryTab(allBookings);
    renderProfAgendaTab(allBookings);
    renderProfContactsTab(allBookings);
    renderProfRatingsTab(currentProf.reviews);
  }

  // Subtab 1: Resumen (Próximos servicios)
  function renderProfSummaryTab(bookings) {
    const tbody = document.getElementById("prof-summary-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";
    const pendingJobs = bookings.filter(b => b.status === "pending");

    if (pendingJobs.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2rem 1rem; color: var(--text-muted);">
            No tienes servicios pendientes en tu agenda. ¡Felicidades!
          </td>
        </tr>
      `;
    } else {
      pendingJobs.sort((a, b) => a.date.localeCompare(b.date)); // Cronológico ascendente
      
      pendingJobs.forEach(job => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${job.clientName}</strong></td>
          <td>${formatDate(job.date)} a las ${job.time}</td>
          <td><span style="font-size:0.85rem; color:var(--text-muted);">${job.description}</span></td>
          <td>$${job.amount.toLocaleString('clp')}</td>
          <td><span class="badge-status paid">Garantizado</span></td>
          <td>
            <button class="btn btn-primary btn-sm btn-complete-job" data-id="${job.id}">
              Completar
            </button>
          </td>
        `;

        tr.querySelector(".btn-complete-job").addEventListener("click", () => {
          completeJobAction(job.id);
        });

        tbody.appendChild(tr);
      });
    }
  }

  // Subtab 2: Agenda Completa
  function renderProfAgendaTab(bookings) {
    const tbody = document.getElementById("prof-agenda-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";
    if (bookings.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 2rem 1rem; color: var(--text-muted);">
            Historial de agenda vacío.
          </td>
        </tr>
      `;
    } else {
      bookings.sort((a, b) => b.date.localeCompare(a.date)); // Descendiente
      
      bookings.forEach(job => {
        const tr = document.createElement("tr");
        let actionHtml = "";
        
        if (job.status === "pending") {
          actionHtml = `<button class="btn btn-primary btn-sm btn-complete-job" data-id="${job.id}">Completar</button>`;
        } else if (job.status === "completed") {
          actionHtml = `<span style="color:var(--success); font-weight:600;"><i data-lucide="check" style="width:14px; height:14px; display:inline-block; vertical-align:middle;"></i> Cobrado</span>`;
        }

        tr.innerHTML = `
          <td><strong>${job.clientName}</strong></td>
          <td style="font-size:0.8rem;">${job.clientPhone}<br>${job.clientEmail}</td>
          <td>${formatDate(job.date)} a las ${job.time}</td>
          <td style="max-width:200px; font-size:0.85rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${job.description}">${job.description}</td>
          <td>$${job.amount.toLocaleString('clp')}</td>
          <td><span class="badge-status paid">${job.status === 'completed' ? 'Liberado' : 'Retenido'}</span></td>
          <td><span class="badge-status ${job.status}">${job.status === 'pending' ? 'Pendiente' : 'Realizado'}</span></td>
          <td>${actionHtml}</td>
        `;

        const btn = tr.querySelector(".btn-complete-job");
        if (btn) {
          btn.addEventListener("click", () => {
            completeJobAction(job.id);
          });
        }

        tbody.appendChild(tr);
      });
    }
  }

  // Acción de Completar Trabajo
  function completeJobAction(jobId) {
    if (confirm("¿Estás seguro de marcar este servicio como COMPLETADO?\n\nAl hacerlo, notificaremos al cliente y liberaremos los fondos de garantía a tu cuenta bancaria.")) {
      window.OficioRedData.updateBookingStatus(jobId, "completed", "paid");
      showToast("¡Servicio completado! El pago ha sido liberado a tus ingresos.", "success");
      renderProfessionalDashboard();
    }
  }

  // Subtab 3: Directorio de Clientes del Profesional
  function renderProfContactsTab(bookings) {
    const tbody = document.getElementById("prof-contacts-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";
    
    // Extraer clientes únicos
    const uniqueClients = {};
    bookings.forEach(b => {
      if (!uniqueClients[b.clientId]) {
        uniqueClients[b.clientId] = {
          name: b.clientName,
          phone: b.clientPhone || "+56 9 XXXX XXXX",
          email: b.clientEmail || "correo@cliente.com",
          lastServiceDate: b.date
        };
      } else {
        // Guardar la fecha más reciente
        if (b.date > uniqueClients[b.clientId].lastServiceDate) {
          uniqueClients[b.clientId].lastServiceDate = b.date;
        }
      }
    });

    const clientList = Object.values(uniqueClients);

    if (clientList.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; padding: 2rem 1rem; color: var(--text-muted);">
            No tienes clientes registrados en tu historial.
          </td>
        </tr>
      `;
    } else {
      clientList.forEach(c => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${c.name}</strong></td>
          <td>${c.phone}</td>
          <td>${c.email}</td>
          <td>${formatDate(c.lastServiceDate)}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  // Subtab 4: Calificaciones en Intranet
  function renderProfRatingsTab(reviews) {
    const container = document.getElementById("prof-ratings-container");
    if (!container) return;

    container.innerHTML = "";
    if (!reviews || reviews.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i data-lucide="message-square-dashed"></i>
          <h3>Aún no tienes comentarios</h3>
          <p>Las opiniones de tus clientes aparecerán aquí cuando califiquen tus trabajos realizados.</p>
        </div>
      `;
    } else {
      reviews.forEach(r => {
        const item = document.createElement("div");
        item.className = "review-item";
        item.innerHTML = `
          <div class="review-header">
            <span class="review-author">${r.name}</span>
            <span class="review-stars">
              ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
            </span>
          </div>
          <p style="font-size: 0.9rem; color: #334155;">"${r.comment}"</p>
          <div style="font-size: 0.75rem; color: var(--text-muted); text-align: right; margin-top:0.25rem;">
            ${r.date}
          </div>
        `;
        container.appendChild(item);
      });
    }
  }

  // --- MODAL DE CALIFICAR (RESEÑA) ---
  let activeReviewBooking = null;

  function openReviewModal(booking) {
    activeReviewBooking = booking;
    
    // Resetear formulario de reseña
    document.getElementById("review-comment").value = "";
    setStarRatingValue(0);
    
    openModal(reviewModal);
  }

  function setStarRatingValue(rating) {
    document.getElementById("review-rating-value").value = rating;
    const stars = document.querySelectorAll(".star-select");
    
    stars.forEach(star => {
      const val = parseInt(star.dataset.value);
      if (val <= rating) {
        star.style.color = "var(--secondary)";
        star.style.fill = "var(--secondary)";
      } else {
        star.style.color = "#cbd5e1";
        star.style.fill = "none";
      }
    });
  }

  // --- EVENT LISTENERS Y LÓGICA DE INTERACCIÓN ---
  function setupEventListeners() {
    
    // 1. Navegación Navbar
    navLinks.home.addEventListener("click", (e) => { e.preventDefault(); navigateTo("landing"); });
    navLinks.search.addEventListener("click", (e) => { e.preventDefault(); navigateTo("search"); });
    navLinks.logo.addEventListener("click", (e) => { e.preventDefault(); navigateTo("landing"); });

    // Enlaces de pie de página (footer)
    document.getElementById("foot-search-link").addEventListener("click", (e) => { e.preventDefault(); navigateTo("search"); });
    document.getElementById("foot-how-link").addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("landing");
      setTimeout(() => {
        document.querySelector(".how-it-works").scrollIntoView({ behavior: "smooth" });
      }, 100);
    });

    document.getElementById("foot-register-prof-link").addEventListener("click", (e) => {
      e.preventDefault();
      // Abrir modal en pestaña de registro y seleccionar rol profesional
      document.getElementById("tab-register-btn").click();
      document.getElementById("register-role").value = "professional";
      triggerRegisterRoleChange();
      openModal(authModal);
    });

    // 2. Modales: Abrir / Cerrar genérico
    document.getElementById("login-trigger-btn").addEventListener("click", () => {
      document.getElementById("tab-login-btn").click();
      openModal(authModal);
    });

    document.getElementById("register-trigger-btn").addEventListener("click", () => {
      document.getElementById("tab-register-btn").click();
      openModal(authModal);
    });

    // Botones de cerrado
    document.getElementById("auth-modal-close").addEventListener("click", () => closeModal(authModal));
    document.getElementById("prof-detail-close").addEventListener("click", () => closeModal(profDetailModal));
    document.getElementById("booking-modal-close").addEventListener("click", () => closeModal(bookingModal));
    document.getElementById("review-modal-close").addEventListener("click", () => closeModal(reviewModal));

    // Cerrar modales haciendo clic afuera en el backdrop
    [authModal, profDetailModal, bookingModal, reviewModal].forEach(modal => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          closeModal(modal);
        }
      });
    });

    // 3. Pestañas de Autenticación (Login vs Registro)
    const tabLogin = document.getElementById("tab-login-btn");
    const tabRegister = document.getElementById("tab-register-btn");
    const formLogin = document.getElementById("login-form");
    const formRegister = document.getElementById("register-form");

    tabLogin.addEventListener("click", () => {
      tabLogin.classList.add("active");
      tabRegister.classList.remove("active");
      formLogin.style.display = "block";
      formRegister.style.display = "none";
      document.getElementById("auth-error-alert").style.display = "none";
    });

    tabRegister.addEventListener("click", () => {
      tabRegister.classList.add("active");
      tabLogin.classList.remove("active");
      formRegister.style.display = "block";
      formLogin.style.display = "none";
      document.getElementById("auth-error-alert").style.display = "none";
    });

    // Selección de rol en registro (muestra campos adicionales de profesional)
    const registerRole = document.getElementById("register-role");
    registerRole.addEventListener("change", triggerRegisterRoleChange);

    function triggerRegisterRoleChange() {
      const profFields = document.getElementById("prof-register-fields");
      if (registerRole.value === "professional") {
        profFields.style.display = "block";
        // Agregar 'required' a los campos críticos de profesional
        document.getElementById("register-prof-title").required = true;
        document.getElementById("register-prof-price").required = true;
        document.getElementById("register-prof-phone").required = true;
        document.getElementById("register-prof-desc").required = true;
      } else {
        profFields.style.display = "none";
        document.getElementById("register-prof-title").required = false;
        document.getElementById("register-prof-price").required = false;
        document.getElementById("register-prof-phone").required = false;
        document.getElementById("register-prof-desc").required = false;
      }
    }

    // 4. Envío de Formularios de Auth
    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const pass = document.getElementById("login-password").value;
      const errorAlert = document.getElementById("auth-error-alert");

      const users = window.OficioRedData.getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);

      if (user) {
        window.OficioRedData.setCurrentUser(user);
        activeUser = user;
        updateNavbar();
        closeModal(authModal);
        showToast(`¡Bienvenido de vuelta, ${user.name}!`, "success");
        
        // Redireccionar al panel correspondiente
        if (user.role === "professional") {
          navigateTo("profDash");
        } else {
          navigateTo("clientDash");
        }
      } else {
        errorAlert.innerText = "Credenciales incorrectas. Inténtalo de nuevo.";
        errorAlert.style.display = "block";
      }
    });

    formRegister.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("register-name").value.trim();
      const email = document.getElementById("register-email").value.trim();
      const pass = document.getElementById("register-password").value;
      const role = document.getElementById("register-role").value;
      const errorAlert = document.getElementById("auth-error-alert");

      if (pass.length < 3) {
        errorAlert.innerText = "La contraseña debe tener al menos 3 caracteres.";
        errorAlert.style.display = "block";
        return;
      }

      let profDetails = null;
      if (role === "professional") {
        const catSelect = document.getElementById("register-prof-category");
        profDetails = {
          title: document.getElementById("register-prof-title").value.trim(),
          category: catSelect.value,
          categoryName: categoryNames[catSelect.value],
          pricePerHour: parseInt(document.getElementById("register-prof-price").value),
          location: document.getElementById("register-prof-location").value,
          phone: document.getElementById("register-prof-phone").value.trim(),
          description: document.getElementById("register-prof-desc").value.trim(),
          experience: "Profesional registrado recientemente en la red"
        };
      }

      try {
        const newUser = window.OficioRedData.registerUser(name, email, pass, role, profDetails);
        window.OficioRedData.setCurrentUser(newUser);
        activeUser = newUser;
        updateNavbar();
        closeModal(authModal);
        showToast("¡Registro exitoso! Tu cuenta ha sido creada.", "success");
        
        if (newUser.role === "professional") {
          navigateTo("profDash");
        } else {
          navigateTo("clientDash");
        }
      } catch (err) {
        errorAlert.innerText = err.message || "Error al registrar usuario.";
        errorAlert.style.display = "block";
      }
    });

    // 5. Cerrar Sesión
    document.getElementById("btn-client-logout").addEventListener("click", logoutAction);
    document.getElementById("btn-prof-logout").addEventListener("click", logoutAction);

    function logoutAction() {
      window.OficioRedData.setCurrentUser(null);
      activeUser = null;
      updateNavbar();
      showToast("Has cerrado sesión correctamente", "info");
      navigateTo("landing");
    }

    // 6. Buscador del Hero (Landing)
    const heroSearchInput = document.getElementById("hero-search-input");
    const heroLocationSelect = document.getElementById("hero-location-select");
    const heroSearchSubmit = document.getElementById("hero-search-submit-btn");

    heroSearchSubmit.addEventListener("click", () => {
      const q = heroSearchInput.value.trim();
      const loc = heroLocationSelect.value;
      
      // Aplicar filtros en la vista de búsqueda
      document.getElementById("filter-search").value = q;
      document.getElementById("filter-location").value = loc;
      
      // Intentar detectar si escribió una categoría en el input
      const cleanQ = q.toLowerCase();
      let detectedCat = "";
      Object.keys(categoryNames).forEach(key => {
        if (cleanQ.includes(key) || categoryNames[key].toLowerCase().includes(cleanQ)) {
          detectedCat = key;
        }
      });
      if (detectedCat) {
        document.getElementById("filter-category").value = detectedCat;
      } else {
        document.getElementById("filter-category").value = "";
      }

      navigateTo("search");
    });

    // 7. Filtros Interactivos (Buscador)
    const fSearch = document.getElementById("filter-search");
    const fCategory = document.getElementById("filter-category");
    const fLocation = document.getElementById("filter-location");
    const fReset = document.getElementById("btn-reset-filters");

    [fSearch, fCategory, fLocation].forEach(el => {
      el.addEventListener("input", renderSearchResults);
    });

    // Radios de calificación
    const ratingRadios = document.querySelectorAll('input[name="filter-rating"]');
    ratingRadios.forEach(radio => {
      radio.addEventListener("change", renderSearchResults);
    });

    fReset.addEventListener("click", () => {
      fSearch.value = "";
      fCategory.value = "";
      fLocation.value = "";
      document.querySelector('input[name="filter-rating"][value="0"]').checked = true;
      renderSearchResults();
    });

    // 8. Botones del Modal de Reserva (Stepper)
    document.getElementById("booking-next-1-btn").addEventListener("click", () => {
      const err = document.getElementById("booking-error-alert");
      if (!bookingState.date || !bookingState.time) {
        err.innerText = "Por favor selecciona un día y una hora disponible para la visita.";
        err.style.display = "block";
      } else {
        err.style.display = "none";
        // Actualizar resumen en Paso 3 anticipadamente
        const dateFormatted = formatDate(bookingState.date);
        document.getElementById("payment-summary-date").innerText = `${dateFormatted} a las ${bookingState.time} hrs`;
        goToBookingStep(2);
      }
    });

    document.getElementById("booking-prev-2-btn").addEventListener("click", () => {
      goToBookingStep(1);
    });

    document.getElementById("booking-next-2-btn").addEventListener("click", () => {
      const desc = document.getElementById("booking-job-desc").value.trim();
      const err = document.getElementById("booking-error-alert");
      
      if (!desc) {
        err.innerText = "Describe detalladamente el requerimiento para que el profesional esté preparado.";
        err.style.display = "block";
      } else {
        err.style.display = "none";
        bookingState.description = desc;
        goToBookingStep(3);
      }
    });

    document.getElementById("booking-prev-3-btn").addEventListener("click", () => {
      goToBookingStep(2);
    });

    // Formateadores de entradas de pago
    setupPaymentCardFormFormatting();

    // Envío del Pago Simulado (Webpay)
    document.getElementById("webpay-payment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      
      // Simular tiempo de carga/procesamiento del pago
      const submitBtn = e.target.querySelector("button[type='submit']");
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i data-lucide="loader" class="animate-spin" style="display:inline-block; vertical-align:middle; margin-right:4px;"></i> Procesando Pago...`;
      if (window.lucide) window.lucide.createIcons();

      setTimeout(() => {
        // Guardar la nueva reserva en base de datos local
        const newBooking = {
          id: `book_${Date.now()}`,
          clientId: activeUser.id,
          clientName: activeUser.name,
          clientPhone: "+56 9 1234 5678", // Simulado
          clientEmail: activeUser.email,
          professionalId: selectedProfessional.id,
          professionalName: selectedProfessional.name,
          date: bookingState.date,
          time: bookingState.time,
          description: bookingState.description,
          amount: bookingState.baseRate, // Se le paga su tarifa base al profesional
          status: "pending",
          paymentStatus: "paid",
          createdAt: new Date().toISOString()
        };

        window.OficioRedData.addBooking(newBooking);
        
        // Limpiar botones y cerrar modal
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        closeModal(bookingModal);
        
        showToast("¡Pago exitoso y reserva agendada! El profesional ha sido notificado.", "success");
        
        // Redirigir al panel del cliente para ver su reserva
        navigateTo("clientDash");
      }, 2000);
    });

    // 9. Calificaciones de estrellas (formulario de reseña)
    const starSelectors = document.querySelectorAll(".star-select");
    starSelectors.forEach(star => {
      star.addEventListener("click", () => {
        const val = parseInt(star.dataset.value);
        setStarRatingValue(val);
      });
    });

    // Envío de calificación
    document.getElementById("review-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const rating = parseInt(document.getElementById("review-rating-value").value);
      const comment = document.getElementById("review-comment").value.trim();

      if (rating === 0) {
        alert("Por favor selecciona una calificación en estrellas.");
        return;
      }

      const review = {
        name: activeUser.name,
        rating: rating,
        comment: comment,
        date: new Date().toISOString().split('T')[0]
      };

      // Guardar reseña en el profesional
      window.OficioRedData.addReview(activeReviewBooking.professionalId, review);
      
      // Marcar la reserva como reseñada en la base de datos
      const bookings = window.OficioRedData.getBookings();
      const idx = bookings.findIndex(b => b.id === activeReviewBooking.id);
      if (idx !== -1) {
        bookings[idx].reviewed = true;
        window.OficioRedData.saveBookings(bookings);
      }

      closeModal(reviewModal);
      showToast("¡Muchas gracias! Tu recomendación alimenta el boca a boca.", "success");
      
      // Recargar panel
      renderClientDashboard();
    });

    // 10. Menu de la Intranet del Profesional (subtabs)
    const profTabs = [
      { btn: document.getElementById("tab-prof-summary-btn"), panel: document.getElementById("subtab-prof-summary") },
      { btn: document.getElementById("tab-prof-agenda-btn"), panel: document.getElementById("subtab-prof-agenda") },
      { btn: document.getElementById("tab-prof-contacts-btn"), panel: document.getElementById("subtab-prof-contacts") },
      { btn: document.getElementById("tab-prof-ratings-btn"), panel: document.getElementById("subtab-prof-ratings") }
    ];

    profTabs.forEach(tab => {
      tab.btn.addEventListener("click", () => {
        // Quitar activos de botones y paneles
        profTabs.forEach(t => {
          t.btn.classList.remove("active");
          t.panel.style.display = "none";
        });
        
        tab.btn.classList.add("active");
        tab.panel.style.display = "block";
        
        if (window.lucide) window.lucide.createIcons();
      });
    });
  }

  // --- CONTROL DE MODALES ---
  function openModal(modal) {
    modal.classList.add("active");
    document.body.style.overflow = "hidden"; // Desactivar scroll fondo
  }

  function closeModal(modal) {
    modal.classList.remove("active");
    document.body.style.overflow = ""; // Reactivar scroll fondo
  }

  // --- MENÚ DE PERFIL EN NAVBAR ---
  function updateNavbar() {
    const container = document.getElementById("nav-auth-section");
    if (!container) return;

    if (activeUser) {
      // Si el usuario está logueado, mostrar su menú de perfil
      const isProf = activeUser.role === "professional";
      const dashboardLabel = isProf ? "Intranet Profesional" : "Mis Reservas";
      const dashboardTarget = isProf ? "profDash" : "clientDash";
      const userAvatar = isProf 
        ? (window.OficioRedData.getProfessionals().find(p => p.id === activeUser.professionalId)?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face")
        : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face";

      container.innerHTML = `
        <div class="user-menu">
          <button class="user-profile-btn" id="user-dropdown-trigger">
            <img src="${userAvatar}" alt="${activeUser.name}">
            <span>${activeUser.name.split(' ')[0]}</span>
            <i data-lucide="chevron-down" style="width:16px; height:16px;"></i>
          </button>
          
          <div id="user-dropdown-menu" style="display:none; position:absolute; right:0; top:calc(100% + 8px); background:white; border:1px solid var(--border); border-radius:var(--radius-md); box-shadow:var(--shadow-lg); width:180px; z-index:150;">
            <button class="btn btn-secondary btn-sm" id="btn-dropdown-dash" style="width:100%; border:none; text-align:left; justify-content:flex-start; padding: 0.75rem 1rem; border-radius:var(--radius-md) var(--radius-md) 0 0;">
              <i data-lucide="layout-dashboard" style="width:16px; margin-right:6px;"></i> ${dashboardLabel}
            </button>
            <button class="btn btn-secondary btn-sm" id="btn-dropdown-logout" style="width:100%; border:none; text-align:left; justify-content:flex-start; padding: 0.75rem 1rem; border-radius:0 0 var(--radius-md) var(--radius-md); color:var(--danger);">
              <i data-lucide="log-out" style="width:16px; margin-right:6px;"></i> Salir
            </button>
          </div>
        </div>
      `;

      // Toggle dropdown click
      const trigger = container.querySelector("#user-dropdown-trigger");
      const menu = container.querySelector("#user-dropdown-menu");
      
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        menu.style.display = menu.style.display === "none" ? "block" : "none";
      });

      // Cerrar dropdown haciendo clic fuera
      document.addEventListener("click", () => {
        if (menu) menu.style.display = "none";
      });

      // Botón Ir a Dashboard
      container.querySelector("#btn-dropdown-dash").addEventListener("click", () => {
        navigateTo(dashboardTarget);
      });

      // Botón Cerrar Sesión
      container.querySelector("#btn-dropdown-logout").addEventListener("click", () => {
        window.OficioRedData.setCurrentUser(null);
        activeUser = null;
        updateNavbar();
        showToast("Sesión cerrada", "info");
        navigateTo("landing");
      });

    } else {
      // Si no hay sesión activa, mostrar botones de login
      container.innerHTML = `
        <button class="btn btn-secondary btn-sm" id="login-trigger-btn">Ingresar</button>
        <button class="btn btn-primary btn-sm" id="register-trigger-btn">Registrarse</button>
      `;

      // Re-asociar eventos
      container.querySelector("#login-trigger-btn").addEventListener("click", () => {
        document.getElementById("tab-login-btn").click();
        openModal(authModal);
      });
      container.querySelector("#register-trigger-btn").addEventListener("click", () => {
        document.getElementById("tab-register-btn").click();
        openModal(authModal);
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  // --- NOTIFICACIONES TOAST DINDÁMICAS ---
  function showToast(message, type = "success") {
    const toast = document.getElementById("app-toast");
    const tMessage = document.getElementById("toast-message");
    const tIcon = document.getElementById("toast-icon");
    
    tMessage.innerText = message;
    
    toast.className = `toast toast-${type} show`;
    
    // Iconos de Toast dinámicos
    if (type === "success") {
      tIcon.setAttribute("data-lucide", "check-circle");
    } else if (type === "error") {
      tIcon.setAttribute("data-lucide", "alert-circle");
    } else {
      tIcon.setAttribute("data-lucide", "info");
    }
    
    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      toast.classList.remove("show");
    }, 4000);
  }

  // --- HELPERS Y FORMATEADORES ---
  
  // Formatear Fecha de YYYY-MM-DD a "D de Mes, YYYY" en español
  function formatDate(dateStr) {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    
    const day = parseInt(parts[2]);
    const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const month = months[parseInt(parts[1]) - 1];
    const year = parts[0];

    return `${day} de ${month}, ${year}`;
  }

  // Formateadores automáticos del formulario de pago
  function setupPaymentCardFormFormatting() {
    const cardInput = document.getElementById("wp-card-number");
    const expiryInput = document.getElementById("wp-card-expiry");
    const cvvInput = document.getElementById("wp-card-cvv");

    if (!cardInput) return;

    // Número de tarjeta: agrupar cada 4 dígitos
    cardInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "");
      let formatted = "";
      for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += " ";
        formatted += value[i];
      }
      e.target.value = formatted.substring(0, 19);
    });

    // Vencimiento: agregar barra automática MM/AA
    expiryInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length > 2) {
        e.target.value = value.substring(0, 2) + "/" + value.substring(2, 4);
      } else {
        e.target.value = value;
      }
    });

    // CVV: Solo números
    cvvInput.addEventListener("input", (e) => {
      e.target.value = e.target.value.replace(/\D/g, "").substring(0, 3);
    });
  }

  // Desencadenar la inicialización
  init();
});
