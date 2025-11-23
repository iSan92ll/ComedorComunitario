const API_BASE_URL = 'https://exaltedly-unlionised-vernie.ngrok-free.dev/api';
const EMAILJS_CONFIG = {
    SERVICE_ID: 'service_jeot7y8',
    TEMPLATE_WELCOME: 'template_4idyvga',
    TEMPLATE_TASK: 'template_vkme3zh',
    PUBLIC_KEY: '2gSZz8A2vVGT8aYOG'
};
const DATE_RANGE = {
    start: new Date(2025, 9, 20),
    end: new Date(2025, 10, 14)
};

let iti = null;

// Utilidades de fecha
const DateUtils = {
    formatDate: (date) => {
        if (!date && date !== 0) return '';
        if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            const [y, m, d] = date.split('-').map(Number);
            return new Date(y, m - 1, d).toLocaleDateString('es-ES');
        }
        const dt = new Date(date);
        if (isNaN(dt)) return String(date);
        return dt.toLocaleDateString('es-ES');
    },

    formatDateTime: (date) => {
        if (!date && date !== 0) return '';
        if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            const [y, m, d] = date.split('-').map(Number);
            return new Date(y, m - 1, d).toLocaleString('es-ES');
        }
        const dt = new Date(date);
        if (isNaN(dt)) return String(date);
        return dt.toLocaleString('es-ES');
    },

    // Verifica si una fecha (posiblemente YYYY-MM-DD) está en el rango definido
    isInRange: (date) => {
        if (!date) return false;
        let checkDate;
        if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            const [y, m, d] = date.split('-').map(Number);
            checkDate = new Date(y, m - 1, d);
        } else {
            checkDate = new Date(date);
        }
        return checkDate >= DATE_RANGE.start && checkDate <= DATE_RANGE.end;
    },

    getWeekDay: (date) => {
        const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        if (!date && date !== 0) return '';
        let dt;
        if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            const [y, m, d] = date.split('-').map(Number);
            dt = new Date(y, m - 1, d);
        } else {
            dt = new Date(date);
        }
        if (isNaN(dt)) return '';
        return days[dt.getDay()];
    },
    
    getToday: () => {
        return new Date().toISOString().split('T')[0];
    },
    
    getNow: () => {
        return new Date().toISOString();
    }
};

// Utilidades de API
const ApiClient = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
            }
            
            // Para respuestas sin contenido (DELETE, etc.)
            if (response.status === 204) {
                return null;
            }
            
            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    },

    async get(endpoint) {
        return this.request(endpoint);
    },

    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    async delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }
};

// Servicio de correo con EmailJS
const EmailService = {
    async sendWelcomeEmail(email, nombre, numeroIdentificacion) {
        try {
            console.log('Enviando email de bienvenida a:', email);
            
            // Cargar EmailJS dinámicamente
            await this.loadEmailJS();
            
            const templateParams = {
                to_email: email,
                to_name: nombre,
                numero_identificacion: numeroIdentificacion
            };

            const result = await emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID,
                EMAILJS_CONFIG.TEMPLATE_WELCOME,
                templateParams,
                EMAILJS_CONFIG.PUBLIC_KEY
            );
            
            console.log('Email de bienvenida enviado:', result);
            return { 
                success: true, 
                message: 'Email de bienvenida enviado exitosamente' 
            };
            
        } catch (error) {
            console.error('Error enviando email de bienvenida:', error);
            return { 
                success: false, 
                message: 'No se pudo enviar el email de bienvenida, pero el usuario fue creado.' 
            };
        }
    },

    async sendTaskAssignmentEmail(email, nombre, tareaInfo) {
        try {
            console.log('Enviando email de tarea a:', email);
            
            // Cargar EmailJS dinámicamente
            await this.loadEmailJS();
            
            const templateParams = {
                to_email: email,
                to_name: nombre,
                elemento_nombre: tareaInfo.elementoNombre,
                elemento_tipo: tareaInfo.elementoTipo,
                fecha: tareaInfo.fecha,
                menu_nombre: tareaInfo.menuNombre,
                observaciones: tareaInfo.observaciones || 'Ninguna',
                estado: 'PENDIENTE'
            };

            const result = await emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID,
                EMAILJS_CONFIG.TEMPLATE_TASK,
                templateParams,
                EMAILJS_CONFIG.PUBLIC_KEY
            );
            
            console.log('Email de tarea enviado:', result);
            return { 
                success: true, 
                message: 'Notificación de tarea enviada al empleado' 
            };
            
        } catch (error) {
            console.error('Error enviando email de tarea:', error);
            return { 
                success: false, 
                message: 'La tarea fue creada, pero no se pudo enviar la notificación por email.' 
            };
        }
    },

    // Cargar EmailJS dinámicamente
    loadEmailJS() {
        return new Promise((resolve, reject) => {
            if (window.emailjs) {
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
            script.onload = () => {
                emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
                resolve();
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
};

// Gestión de autenticación
const AuthManager = {
    getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },

    setCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    },

    isLoggedIn() {
        return this.getCurrentUser() !== null;
    },

    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.rol === 'ADMIN';
    },

    isJefe() {
        const user = this.getCurrentUser();
        return user && user.rol === 'JEFE';
    },

    isEmpleado() {
        const user = this.getCurrentUser();
        return user && user.rol === 'EMPLEADO';
    },

    canManageUsers() {
        return this.isAdmin();
    },

    canManageMenus() {
        return this.isAdmin();
    },

    canManageTasks() {
        return this.isAdmin() || this.isJefe();
    },

    canViewAllTasks() {
        return this.isAdmin() || this.isJefe();
    },

    getRoleColor() {
        const user = this.getCurrentUser();
        if (!user) return 'secondary';
        
        switch(user.rol) {
            case 'ADMIN': return 'role-admin';
            case 'JEFE': return 'role-jefe';
            case 'EMPLEADO': return 'role-empleado';
            default: return 'secondary';
        }
    },

    logout() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        window.location.href = 'index.html';
    }
};

// Validaciones
// Validaciones
const Validators = {
    // Inicializar validaciones al cargar el DOM
    init() {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(this.inicializarTelefonoInternacional, 500);
            this.configurarValidacionesEnTiempoReal();
        });
    },

    // Configurar validaciones en tiempo real para todos los campos
    configurarValidacionesEnTiempoReal() {
        // Validaciones para recuperación
        const recoveryPhoneVerification = document.getElementById('recovery-phone-verification');
        const recoveryNewPassword = document.getElementById('recovery-new-password');
        const recoveryConfirmPassword = document.getElementById('recovery-confirm-password');

        if (recoveryPhoneVerification) {
            recoveryPhoneVerification.addEventListener('input', () => {
                this.limpiarValidacion(recoveryPhoneVerification);
                // Auto-formatear a solo números y limitar a 4 dígitos
                recoveryPhoneVerification.value = recoveryPhoneVerification.value.replace(/\D/g, '').slice(0, 4);
            });
        }

        if (recoveryNewPassword) {
            recoveryNewPassword.addEventListener('input', () => this.limpiarValidacion(recoveryNewPassword));
            recoveryNewPassword.addEventListener('blur', () => this.validarPassword(recoveryNewPassword));
        }

        if (recoveryConfirmPassword) {
            recoveryConfirmPassword.addEventListener('input', () => this.limpiarValidacion(recoveryConfirmPassword));
        }
        
        const usuarioEmail = document.getElementById('usuario-email');
        if (usuarioEmail) {
            usuarioEmail.addEventListener('blur', () => this.validarEmailEnTiempoReal(usuarioEmail));
            usuarioEmail.addEventListener('input', () => this.limpiarValidacion(usuarioEmail));
        }
    },

    // Inicializar el validador de teléfono internacional
    inicializarTelefonoInternacional() {
        const telefonoInput = document.getElementById('usuario-telefono');
        
        if (telefonoInput && window.intlTelInput) {
            // Destruir la instancia anterior si existe
            if (iti) {
                iti.destroy();
            }

            iti = window.intlTelInput(telefonoInput, {
                initialCountry: "co",
                preferredCountries: ["co", "us", "mx", "es", "ar", "gb", "de"],
                separateDialCode: true,
                utilsScript: "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/17.0.19/js/utils.js",
                customPlaceholder: function(selectedCountryPlaceholder, selectedCountryData) {
                    return "Ej: " + selectedCountryPlaceholder;
                }
            });

            // Manejar eventos de cambio y validación
            telefonoInput.addEventListener('blur', () => this.validarTelefono());
        }
    },

    // Validar texto real usando LanguageTool API
    async validarTextoRealAPI(texto, campo, tipo = "texto", maxErrores = 0) {
        if (!texto || texto.trim().length < 3) {
            return true; // Textos muy cortos no se validan
        }

        try {
            const response = await fetch("https://api.languagetoolplus.com/v2/check", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: `text=${encodeURIComponent(texto)}&language=es`
            });
            
            const data = await response.json();
            
            if (data.matches && data.matches.length > maxErrores) {
                const erroresGraves = data.matches.filter(match => 
                    match.rule && match.rule.issueType !== 'typographical'
                );
                
                if (erroresGraves.length > maxErrores) {
                    this.mostrarErrorCampo(campo, `El ${tipo} contiene errores gramaticales o palabras inventadas.`);
                    return false;
                }
            }
            
            return true;
        } catch (e) {
            console.warn('LanguageTool API no disponible, continuando sin validación de texto');
            return true; // No bloquear si la API falla
        }
    },
    
    // Validar teléfono internacional
    validarTelefono() {
        const campo = document.getElementById('usuario-telefono');
        if (!campo || !iti) return false;
        
        const valor = campo.value.trim();
        this.limpiarValidacion(campo);
        
        if (!iti.isValidNumber()) {
            this.mostrarErrorCampo(campo, 'Número de teléfono no válido para el país seleccionado');
            return false;
        }
        
        const numeroCompleto = iti.getNumber();
        if (numeroCompleto.replace(/\D/g, '').length < 8) {
            this.mostrarErrorCampo(campo, 'El número de teléfono es demasiado corto');
            return false;
        }
        
        // Guardar el número completo en un campo oculto si existe
        const telefonoCompleto = document.getElementById('telefono-completo');
        if (telefonoCompleto) {
            telefonoCompleto.value = numeroCompleto;
        }
        
        campo.classList.add('is-valid');
        return true;
    },

    // Validar formulario de usuario - MODIFICADO: limpia validaciones antes de validar
    async validarFormularioUsuario() {
        // Limpiar todas las validaciones anteriores antes de empezar
        this.limpiarTodasLasValidaciones('formulario-usuario');
        
        let valido = true;
        
        // Validar nombre
        const nombre = document.getElementById('usuario-nombre');
        if (!await this.validarCampoTexto(nombre, 'nombre', 3, 50)) {
            valido = false;
        }
        
        // Validar tipo identificación
        const tipoiden = document.getElementById('usuario-tipoiden');
        if (!tipoiden.value) {
            this.mostrarErrorCampo(tipoiden, 'El tipo de identificación es requerido');
            valido = false;
        } else {
            tipoiden.classList.add('is-valid');
        }
        
        // Validar número identificación
        const numeroiden = document.getElementById('usuario-numeroiden');
        if (!numeroiden.value || numeroiden.value.length < 4) {
            this.mostrarErrorCampo(numeroiden, 'Número de identificación válido requerido (mínimo 4 dígitos)');
            valido = false;
        } else if (!/^\d+$/.test(numeroiden.value)) {
            this.mostrarErrorCampo(numeroiden, 'Solo se permiten números');
            valido = false;
        } else {
            numeroiden.classList.add('is-valid');
        }
        
        // Validar teléfono
        if (!this.validarTelefono()) {
            valido = false;
        }
        
        // Validar rol
        const rol = document.getElementById('usuario-rol');
        if (!rol.value) {
            this.mostrarErrorCampo(rol, 'El rol es requerido');
            valido = false;
        } else {
            rol.classList.add('is-valid');
        }
        
        // Validar estado
        const activo = document.getElementById('usuario-activo');
        if (!activo.value) {
            this.mostrarErrorCampo(activo, 'El estado es requerido');
            valido = false;
        } else {
            activo.classList.add('is-valid');
        }
        
        // Validar contraseña (solo para nuevo usuario)
        const password = document.getElementById('usuario-password');
        if (password) {
            if (!password.value || password.value.length < 6) {
                this.mostrarErrorCampo(password, 'La contraseña debe tener al menos 6 caracteres');
                valido = false;
            } else {
                password.classList.add('is-valid');
            }
        }
        
        return valido;
    },
    
    // Validar campo de texto genérico
    async validarCampoTexto(campo, nombreCampo, minLength = 2, maxLength = 100) {
        const valor = campo.value.trim();
        this.limpiarValidacion(campo);
        
        if (!valor) {
            this.mostrarErrorCampo(campo, `El ${nombreCampo} no puede estar vacío`);
            return false;
        }
        
        if (valor.length < minLength) {
            this.mostrarErrorCampo(campo, `El ${nombreCampo} debe tener al menos ${minLength} caracteres`);
            return false;
        }
        
        if (valor.length > maxLength) {
            this.mostrarErrorCampo(campo, `El ${nombreCampo} no puede tener más de ${maxLength} caracteres`);
            return false;
        }
        
        if (valor.length >= 3) {
            const textoValido = await this.validarTextoRealAPI(valor, campo, nombreCampo);
            if (!textoValido) {
                return false;
            }
        }
        
        campo.classList.add('is-valid');
        return true;
    },

    // Validar formulario de menú - MODIFICADO: limpia validaciones antes de validar
    async validarFormularioMenu() {
        // Limpiar todas las validaciones anteriores antes de empezar
        this.limpiarTodasLasValidaciones('formulario-menu');
        
        let valido = true;

        // Validar nombre del menú
        const nombre = document.getElementById('menu-nombre');
        if (!await this.validarCampoTexto(nombre, 'nombre del menú', 3, 100)) {
            valido = false;
        }

        // Validar descripción (opcional)
        const descripcion = document.getElementById('menu-descripcion');
        if (!await this.validarCampoTextoGrande(descripcion, 'descripción', 500)) {
            valido = false;
        }

        return valido;
    },

    // Validar formulario de elemento - MODIFICADO: limpia validaciones antes de validar
    async validarFormularioElemento() {
        // Limpiar todas las validaciones anteriores antes de empezar
        this.limpiarTodasLasValidaciones('formulario-elemento');
        
        let valido = true;

        // Validar nombre del elemento
        const nombre = document.getElementById('elemento-nombre');
        if (!await this.validarCampoTexto(nombre, 'nombre del elemento', 3, 100)) {
            valido = false;
        }

        // Validar tipo
        const tipo = document.getElementById('elemento-tipo');
        if (!tipo.value) {
            this.mostrarErrorCampo(tipo, 'El tipo es requerido');
            valido = false;
        } else {
            tipo.classList.add('is-valid');
        }

        // Validar descripción (opcional)
        const descripcion = document.getElementById('elemento-descripcion');
        if (!await this.validarCampoTextoGrande(descripcion, 'descripción', 500)) {
            valido = false;
        }

        // Validar menú
        const menu = document.getElementById('elemento-menu');
        if (!menu.value) {
            this.mostrarErrorCampo(menu, 'El menú es requerido');
            valido = false;
        } else {
            menu.classList.add('is-valid');
        }

        return valido;
    },

    // Validar formulario de tarea - MODIFICADO: limpia validaciones antes de validar
    async validarFormularioTarea() {
        // Limpiar todas las validaciones anteriores antes de empezar
        this.limpiarTodasLasValidaciones('formulario-tarea');
        
        let valido = true;

        // Validar observaciones (opcional)
        const observaciones = document.getElementById('tarea-observaciones');
        if (!await this.validarCampoTexto(observaciones, 'observaciones')) {
            valido = false;
        }

        return valido;
    },

    // MODIFICADO: limpiar validaciones antes de validar
    validarRecoveryStep1() {
        const campo = document.getElementById('recovery-numeroiden');
        this.limpiarValidacion(campo);
        
        if (!campo.value || campo.value.length < 4) {
            this.mostrarErrorCampo(campo, 'Número de identificación válido requerido');
            return false;
        }
        
        campo.classList.add('is-valid');
        return true;
    },

    // MODIFICADO: limpiar validaciones antes de validar
    validarRecoveryStep2() {
        const campo = document.getElementById('recovery-phone-verification');
        this.limpiarValidacion(campo);
        
        if (!campo.value || !/^\d{4}$/.test(campo.value)) {
            this.mostrarErrorCampo(campo, 'Deben ser exactamente 4 dígitos numéricos');
            return false;
        }
        
        campo.classList.add('is-valid');
        return true;
    },

    // MODIFICADO: limpiar validaciones antes de validar
    validarRecoveryStep3() {
        // Limpiar validaciones de ambos campos
        const nuevaPassword = document.getElementById('recovery-new-password');
        const confirmPassword = document.getElementById('recovery-confirm-password');
        
        this.limpiarValidacion(nuevaPassword);
        this.limpiarValidacion(confirmPassword);
        
        let valido = true;

        if (!nuevaPassword.value || nuevaPassword.value.length < 6) {
            this.mostrarErrorCampo(nuevaPassword, 'La contraseña debe tener al menos 6 caracteres');
            valido = false;
        } else {
            nuevaPassword.classList.add('is-valid');
        }

        if (!confirmPassword.value) {
            this.mostrarErrorCampo(confirmPassword, 'Confirma tu contraseña');
            valido = false;
        } else if (nuevaPassword.value !== confirmPassword.value) {
            this.mostrarErrorCampo(confirmPassword, 'Las contraseñas no coinciden');
            valido = false;
        } else {
            confirmPassword.classList.add('is-valid');
        }

        return valido;
    },

    // Validar email
    validarEmail() {
        const campo = document.getElementById('usuario-email');
        if (!campo) return false;
        
        const valor = campo.value.trim();
        const emailRegex = /^[a-zA-Z0-9._%+-]{3,}@[a-zA-Z0-9-]{2,}\.[a-zA-Z]{2,}(\.com|\.co|\.gov\.co|\.gov\.com|\.org|\.edu\.co|\.net|\.info)$/i;
        const emailRegex2 = /^[a-zA-Z0-9._%+-]{3,}@[a-zA-Z]{2,}(\.com|\.co|\.gov\.co|\.gov\.com|\.org|\.edu\.co|\.net|\.info)$/i;
        
        campo.classList.remove('is-valid', 'is-invalid');
        
        if (!valor) {
            this.mostrarErrorCampo(campo, 'El email no puede estar vacío');
            return false;
        }
        
        if (!emailRegex.test(valor) && !emailRegex2.test(valor)) {
            this.mostrarErrorCampo(campo, 'El correo debe tener un formato válido (ej: usuario@dominio.com)');
            return false;
        }
        
        // Validar estructura básica del email
        const partes = valor.split('@');
        if (partes.length !== 2) {
            this.mostrarErrorCampo(campo, 'Formato de email inválido');
            return false;
        }
        
        const usuario = partes[0];
        const dominio = partes[1];
        
        if (usuario.length < 3) {
            this.mostrarErrorCampo(campo, 'La parte del usuario debe tener al menos 3 caracteres');
            return false;
        }
        
        if (dominio.length < 5) {
            this.mostrarErrorCampo(campo, 'El dominio del email es demasiado corto');
            return false;
        }
        
        campo.classList.add('is-valid');
        return true;
    },
    
    validarPassword(campo) {
        const valor = campo.value;
        this.limpiarValidacion(campo);
        
        if (!valor) {
            this.mostrarErrorCampo(campo, 'La contraseña no puede estar vacía');
            return false;
        }
        
        if (valor.length < 6) {
            this.mostrarErrorCampo(campo, 'La contraseña debe tener al menos 6 caracteres');
            return false;
        }
        
        campo.classList.add('is-valid');
        return true;
    },

    // NUEVO MÉTODO: Limpiar todas las validaciones de un formulario
    limpiarTodasLasValidaciones(formId) {
        const formulario = document.getElementById(formId);
        if (!formulario) return;
        
        const campos = formulario.querySelectorAll('input, select, textarea');
        campos.forEach(campo => this.limpiarValidacion(campo));
    },

    // Utilidades de validación - MODIFICADO: ahora elimina TODOS los mensajes de error
    limpiarValidacion(campo) {
        if (!campo) return;
        campo.classList.remove('is-invalid', 'is-valid');
        const parent = campo.parentElement;
        if (parent) {
            const feedbacks = parent.querySelectorAll('.invalid-feedback');
            feedbacks.forEach(feedback => feedback.remove());
        }
    },

    mostrarErrorCampo(campo, mensaje) {
        // Primero limpiar cualquier error anterior
        this.limpiarValidacion(campo);
        
        // Luego mostrar el nuevo error
        campo.classList.add('is-invalid');
        const feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        feedback.textContent = mensaje;
        
        const parent = campo.parentElement;
        if (parent) {
            parent.appendChild(feedback);
        }
    },

    mostrarNotificacion(mensaje, tipo = 'info') {
        if (window.alertify) {
            switch(tipo) {
                case 'error': alertify.error(mensaje); break;
                case 'success': alertify.success(mensaje); break;
                default: alertify.message(mensaje);
            }
        } else {
            alert(mensaje);
        }
    },

    limpiarValidacionesFormulario(formId) {
        const campos = document.querySelectorAll(`#${formId} input, #${formId} select, #${formId} textarea`);
        campos.forEach(campo => this.limpiarValidacion(campo));
    }
};

// Inicializar validaciones
Validators.init();

// Exportar para uso global
window.DateUtils = DateUtils;
window.ApiClient = ApiClient;
window.AuthManager = AuthManager;
window.Validators = Validators;
window.EmailService = EmailService;
window.iti = iti;