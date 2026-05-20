// OficioRed - Base de Datos Ficticia y Manejo de Estado Local

(function() {
  const INITIAL_PROFESSIONALS = [
    {
      id: "prof_1",
      name: "Roberto Gómez",
      title: "Gasfíter e Instalador Sanitario Certificado",
      category: "gasfiter",
      categoryName: "Gasfitería",
      rating: 4.9,
      reviewCount: 38,
      pricePerHour: 18000,
      location: "Santiago Centro",
      description: "Más de 15 años de experiencia en reparación de fugas, instalación de calefón, grifería y mantención de alcantarillado. Rápido, limpio y de confianza. Atención de urgencias.",
      experience: "15 años de experiencia independiente, ex-técnico de Metrogas.",
      phone: "+56 9 8765 4321",
      email: "gasfiter@correo.com",
      avatar: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&h=150&fit=crop&crop=face",
      featured: true,
      reviews: [
        { name: "Patricia Vera", rating: 5, comment: "Excelente servicio. Llegó puntual a reparar la fuga del lavaplatos y cobró lo justo. Muy recomendado.", date: "2026-05-10" },
        { name: "Jorge Morales", rating: 5, comment: "Instaló un calefón nuevo rápidamente. Se nota que sabe mucho de su oficio.", date: "2026-05-04" },
        { name: "Sonia Díaz", rating: 4, comment: "Buen trabajo, aunque se retrasó unos 20 minutos. Muy amable.", date: "2026-04-28" }
      ]
    },
    {
      id: "prof_2",
      name: "Marcela Paz",
      title: "Contadora Auditora e Independiente",
      category: "contador",
      categoryName: "Contabilidad",
      rating: 4.8,
      reviewCount: 24,
      pricePerHour: 25000,
      location: "Providencia",
      description: "Asesoría contable y tributaria para PYMEs, profesionales independientes y personas naturales. Declaración de renta (F22), regularización de deudas SII y contabilidad mensual simplificada.",
      experience: "Contadora Pública por la USACH. 8 años trabajando con emprendedores.",
      phone: "+56 9 7654 3210",
      email: "contador@correo.com",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face",
      featured: true,
      reviews: [
        { name: "Andrés Silva", rating: 5, comment: "Marcela salvó mi declaración de renta este año. Explicó todo de forma sencilla y me ayudó a ahorrar impuestos legalmente.", date: "2026-05-12" },
        { name: "Lucía Castro", rating: 4, comment: "Excelente gestión de mi contabilidad mensual de la pastelería. Muy ordenada.", date: "2026-05-01" }
      ]
    },
    {
      id: "prof_3",
      name: "Juan Cerda",
      title: "Cerrajería de Emergencia 24/7",
      category: "cerrajero",
      categoryName: "Cerrajería",
      rating: 4.7,
      reviewCount: 52,
      pricePerHour: 15000,
      location: "Las Condes",
      description: "Apertura de puertas de casas y vehículos sin daños. Cambio de combinación de llaves, instalación de cerraduras de seguridad y chapas eléctricas. Servicio rápido y confiable a domicilio.",
      experience: "Cerrajero de oficio heredado familiar, 10 años en el sector oriente.",
      phone: "+56 9 6543 2109",
      email: "cerrajero@correo.com",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      featured: true,
      reviews: [
        { name: "Claudio Pinilla", rating: 5, comment: "Me quedé fuera de mi departamento un domingo a las 11 PM. Juan llegó en 20 minutos y abrió la chapa en un santiamén. Un salvavidas.", date: "2026-05-18" },
        { name: "Marta Rivas", rating: 4, comment: "Buen cambio de cerradura en la puerta principal. Muy profesional.", date: "2026-05-15" }
      ]
    },
    {
      id: "prof_4",
      name: "Carlos Retamal",
      title: "Asesor y Vendedor de Autos Usados",
      category: "vendedor_autos",
      categoryName: "Asesoría Automotriz",
      rating: 4.9,
      reviewCount: 19,
      pricePerHour: 30000,
      location: "Vitacura",
      description: "Te asesoro en la compra o venta de tu auto usado. Revisión mecánica pre-compra completa, escaneo de fallas, verificación de historial legal, multas y negociación del precio para que compres seguro.",
      experience: "Mecánico automotriz Duoc UC, 6 años asesorando compras particulares.",
      phone: "+56 9 5432 1098",
      email: "carlos.autos@correo.com",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
      featured: false,
      reviews: [
        { name: "Mauricio G.", rating: 5, comment: "Contraté a Carlos para revisar un SUV que quería comprar. Detectó un choque oculto y nos ahorró una pésima compra. Al final me ayudó a encontrar otro auto impecable.", date: "2026-05-08" }
      ]
    },
    {
      id: "prof_5",
      name: "Ana María Silva",
      title: "Administradora Profesional de Edificios y Condominios",
      category: "administrador",
      categoryName: "Administración",
      rating: 4.6,
      reviewCount: 12,
      pricePerHour: 35000,
      location: "Ñuñoa",
      description: "Administración eficiente y transparente de comunidades. Control de gastos comunes, supervisión de personal de conserjería y mantenimiento, conciliación bancaria y cumplimiento de la Ley de Copropiedad.",
      experience: "Administradora registrada en la plataforma nacional, 7 años administrando comunidades medianas y grandes.",
      phone: "+56 9 4321 0987",
      email: "anamaria.admin@correo.com",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
      featured: false,
      reviews: [
        { name: "Comité de Administración Edificio Los Abedules", rating: 5, comment: "Desde que Ana María asumió, las finanzas están claras y se redujo la morosidad un 25%. Excelente profesional.", date: "2026-04-20" }
      ]
    },
    {
      id: "prof_6",
      name: "Esteban Soto",
      title: "Electricista Instalador Autorizado SEC",
      category: "electricista",
      categoryName: "Electricidad",
      rating: 4.8,
      reviewCount: 31,
      pricePerHour: 18000,
      location: "Maipú",
      description: "Instalaciones eléctricas residenciales y comerciales. Declaración TE1, aumento de capacidad eléctrica, tableros de distribución, cableado estructurado e iluminación LED. Seguridad garantizada.",
      experience: "Electricista autorizado SEC Clase B. 12 años de trayectoria.",
      phone: "+56 9 3210 9876",
      email: "esteban.elec@correo.com",
      avatar: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150&h=150&fit=crop&crop=face",
      featured: true,
      reviews: [
        { name: "Raúl Ibáñez", rating: 5, comment: "Cambió todo el tablero eléctrico de mi casa antigua. Muy ordenado para trabajar y entregó los certificados rápidamente.", date: "2026-05-14" }
      ]
    }
  ];

  const INITIAL_USERS = [
    {
      id: "user_client_1",
      name: "Felipe Larraín",
      email: "cliente@correo.com",
      password: "123", // Contraseña simple para prototipo
      role: "client"
    },
    {
      id: "user_prof_1",
      name: "Roberto Gómez",
      email: "gasfiter@correo.com",
      password: "123",
      role: "professional",
      professionalId: "prof_1"
    },
    {
      id: "user_prof_2",
      name: "Marcela Paz",
      email: "contador@correo.com",
      password: "123",
      role: "professional",
      professionalId: "prof_2"
    },
    {
      id: "user_prof_3",
      name: "Juan Cerda",
      email: "cerrajero@correo.com",
      password: "123",
      role: "professional",
      professionalId: "prof_3"
    }
  ];

  const INITIAL_BOOKINGS = [
    {
      id: "book_1",
      clientId: "user_client_1",
      clientName: "Felipe Larraín",
      clientPhone: "+56 9 1111 2222",
      clientEmail: "cliente@correo.com",
      professionalId: "prof_1",
      professionalName: "Roberto Gómez",
      date: "2026-05-22",
      time: "10:00",
      description: "Reparación de filtración bajo la tina del baño principal.",
      amount: 18000,
      status: "pending",
      paymentStatus: "paid",
      createdAt: "2026-05-19T14:30:00Z"
    },
    {
      id: "book_2",
      clientId: "user_client_1",
      clientName: "Felipe Larraín",
      clientPhone: "+56 9 1111 2222",
      clientEmail: "cliente@correo.com",
      professionalId: "prof_2",
      professionalName: "Marcela Paz",
      date: "2026-05-25",
      time: "15:30",
      description: "Reunión inicial para consultoría de declaración de renta atrasada.",
      amount: 25000,
      status: "pending",
      paymentStatus: "paid",
      createdAt: "2026-05-19T16:15:00Z"
    },
    {
      id: "book_3",
      clientId: "user_client_2", // Cliente ficticio para ver datos en el panel del profesional
      clientName: "Carolina Valdés",
      clientPhone: "+56 9 9988 7766",
      clientEmail: "caro.valdes@correo.com",
      professionalId: "prof_1",
      professionalName: "Roberto Gómez",
      date: "2026-05-18",
      time: "11:00",
      description: "Cambio de llaves de paso en patio exterior.",
      amount: 36000, // 2 horas
      status: "completed",
      paymentStatus: "paid",
      createdAt: "2026-05-16T09:00:00Z",
      reviewed: true
    }
  ];

  // Helper local storage para inicializar y guardar datos
  function getStorage(key, defaultValue) {
    const data = localStorage.getItem(key);
    if (!data) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(data);
  }

  function setStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Objeto de exportación global
  window.OficioRedData = {
    getProfessionals: () => getStorage("oficiored_professionals", INITIAL_PROFESSIONALS),
    saveProfessionals: (data) => setStorage("oficiored_professionals", data),
    
    getUsers: () => getStorage("oficiored_users", INITIAL_USERS),
    saveUsers: (data) => setStorage("oficiored_users", data),

    getBookings: () => getStorage("oficiored_bookings", INITIAL_BOOKINGS),
    saveBookings: (data) => setStorage("oficiored_bookings", data),

    // Sesión activa (cliente o profesional)
    getCurrentUser: () => {
      const u = localStorage.getItem("oficiored_current_user");
      return u ? JSON.parse(u) : null;
    },
    setCurrentUser: (user) => {
      if (user) {
        localStorage.setItem("oficiored_current_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("oficiored_current_user");
      }
    },

    // Agregar nueva reserva
    addBooking: (booking) => {
      const bookings = window.OficioRedData.getBookings();
      bookings.push(booking);
      window.OficioRedData.saveBookings(bookings);
    },

    // Actualizar estado de reserva
    updateBookingStatus: (bookingId, status, paymentStatus) => {
      const bookings = window.OficioRedData.getBookings();
      const idx = bookings.findIndex(b => b.id === bookingId);
      if (idx !== -1) {
        if (status) bookings[idx].status = status;
        if (paymentStatus) bookings[idx].paymentStatus = paymentStatus;
        window.OficioRedData.saveBookings(bookings);
        return bookings[idx];
      }
      return null;
    },

    // Agregar reseña a un profesional
    addReview: (professionalId, review) => {
      const professionals = window.OficioRedData.getProfessionals();
      const idx = professionals.findIndex(p => p.id === professionalId);
      if (idx !== -1) {
        professionals[idx].reviews.unshift(review);
        // Recalcular promedio de rating
        const total = professionals[idx].reviews.reduce((sum, r) => sum + r.rating, 0);
        professionals[idx].rating = parseFloat((total / professionals[idx].reviews.length).toFixed(1));
        professionals[idx].reviewCount = professionals[idx].reviews.length;
        window.OficioRedData.saveProfessionals(professionals);
        return professionals[idx];
      }
      return null;
    },

    // Registrar nuevo usuario
    registerUser: (name, email, password, role, professionalDetails = null) => {
      const users = window.OficioRedData.getUsers();
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("El correo electrónico ya está registrado.");
      }

      const userId = `user_${Date.now()}`;
      let professionalId = null;

      if (role === "professional" && professionalDetails) {
        professionalId = `prof_${Date.now()}`;
        const professionals = window.OficioRedData.getProfessionals();
        const newProf = {
          id: professionalId,
          name: name,
          title: professionalDetails.title,
          category: professionalDetails.category,
          categoryName: professionalDetails.categoryName,
          rating: 5.0,
          reviewCount: 0,
          pricePerHour: parseInt(professionalDetails.pricePerHour),
          location: professionalDetails.location,
          description: professionalDetails.description,
          experience: professionalDetails.experience || "Iniciando de forma independiente",
          phone: professionalDetails.phone,
          email: email,
          avatar: professionalDetails.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face",
          featured: false,
          reviews: []
        };
        professionals.push(newProf);
        window.OficioRedData.saveProfessionals(professionals);
      }

      const newUser = {
        id: userId,
        name,
        email,
        password,
        role,
        ...(professionalId && { professionalId })
      };

      users.push(newUser);
      window.OficioRedData.saveUsers(users);
      return newUser;
    }
  };
})();
