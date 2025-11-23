class DashboardApp {
    constructor() {
        this.currentUser = null;
        this.menus = [];
        this.elementos = [];
        this.programaciones = [];
        this.tareas = [];
        this.usuarios = [];
        this.currentMenuId = null;
        this.init();
    }

    async init() {
        if (!AuthManager.isLoggedIn()) {
            window.location.href = 'index.html';
            return;
        }

        this.currentUser = AuthManager.getCurrentUser();
        this.bindEvents();
        this.loadUserInfo();
        this.setupNavigation();
        await this.loadInitialData();
        this.showSection('dashboard');
    }

    bindEvents() {
        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => {
            AuthManager.logout();
        });

        // Navigation
        document.querySelectorAll('.nav-link[data-section]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                // Usar currentTarget en lugar de target para obtener el elemento al que está adjunto el evento
                const section = link.getAttribute('data-section');
                // Remover clase active de todos los enlaces
                document.querySelectorAll('.nav-link').forEach(navLink => {
                    navLink.classList.remove('active');
                });
                // Añadir clase active al enlace seleccionado
                link.classList.add('active');
                this.showSection(section);
            });
        });

        // Botones de acción según permisos
        // Usamos comprobaciones defensivas por si AuthManager no implementa los métodos nuevos
        if (typeof AuthManager.canManageTasks === 'function') {
            if (AuthManager.canManageTasks()) {
                document.getElementById('add-task-btn')?.addEventListener('click', () => this.showTareaModal());
            }
        } else {
            // Fallback a la antigua verificación (JEFE)
            if (typeof AuthManager.isJefe === 'function' && AuthManager.isJefe()) {
                document.getElementById('add-task-btn')?.addEventListener('click', () => this.showTareaModal());
            } else {
                // por seguridad, si no existe AuthManager.isJefe se sigue mostrando el botón solo si existe en el DOM
                // pero no se añade el listener automáticamente
            }
        }

        if (typeof AuthManager.canManageUsers === 'function') {
            if (AuthManager.canManageUsers()) {
                document.getElementById('add-user-btn')?.addEventListener('click', () => this.showUsuarioModal());
            }
        } else {
            if (typeof AuthManager.isJefe === 'function' && AuthManager.isJefe()) {
                document.getElementById('add-user-btn')?.addEventListener('click', () => this.showUsuarioModal());
            }
        }

        // Filtros
        document.getElementById('history-date')?.addEventListener('change', () => this.renderHistory());
        document.getElementById('history-employee')?.addEventListener('change', () => this.renderHistory());
    }

    loadUserInfo() {
        document.getElementById('user-name').textContent = this.currentUser.nombre;
        
        // Mostrar badge de rol
        const roleBadge = document.getElementById('user-role-badge');
        if (roleBadge) {
            roleBadge.textContent = this.currentUser.rol;
            // Intentar usar un método de AuthManager para obtener la clase de color, si no existe usar el helper local
            const roleColorClass = (typeof AuthManager.getRoleColor === 'function') ? AuthManager.getRoleColor() : this.getRoleBadgeColor(this.currentUser.rol);
            roleBadge.className = `user-role-badge ${roleColorClass}`;
        }

        // Mostrar mensaje de bienvenida según rol
        const welcomeMessage = document.getElementById('welcome-message');
        const welcomeText = document.getElementById('welcome-text');
        if (welcomeMessage && welcomeText) {
            let welcomeMsg = '';
            switch(this.currentUser.rol) {
                case 'ADMIN':
                    welcomeMsg = 'Bienvenido Administrador. Tienes acceso completo al sistema.';
                    break;
                case 'JEFE':
                    welcomeMsg = 'Bienvenido Jefe. Puedes gestionar tareas y ver reportes.';
                    break;
                case 'EMPLEADO':
                    welcomeMsg = 'Bienvenido Empleado. Revisa tus tareas asignadas.';
                    break;
                default:
                    welcomeMsg = 'Bienvenido al sistema.';
            }
            welcomeText.textContent = welcomeMsg;
            welcomeMessage.style.display = 'block';
        }
        
        // Mostrar/ocultar secciones según permisos
        const userLink = document.getElementById('user-management-link');
        const menuLink = document.getElementById('menu-management-link');
        const taskLink = document.getElementById('task-management-link');

        // Asegurar que los elementos existen antes de modificarlos
        if (userLink && menuLink && taskLink) {
            // Lógica para ADMIN
            if (this.currentUser.rol === 'ADMIN') {
                userLink.style.display = 'block';
                menuLink.style.display = 'block';
                taskLink.style.display = 'block';
            }
            // Lógica para JEFE
            else if (this.currentUser.rol === 'JEFE') {
                userLink.style.display = 'none';
                menuLink.style.display = 'none';
                taskLink.style.display = 'block';
            }
            // Para otros roles, ocultar todas las secciones administrativas
            else {
                userLink.style.display = 'none';
                menuLink.style.display = 'none';
                taskLink.style.display = 'none';
            }
        }
    // currentUser cargado
    }

    setupNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', function() {
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }

    async loadInitialData() {
        try {
            const results = await Promise.allSettled([
                this.loadMenus(),
                this.loadElementos(),
                this.loadProgramaciones(),
                this.loadTareas(),
                this.loadUsuarios()
            ]);
            results.forEach((result, index) => {
                const dataTypes = ['menús', 'elementos', 'programaciones', 'tareas', 'usuarios'];
                if (result.status === 'rejected') {
                    console.error(`Error cargando ${dataTypes[index]}:`, result.reason);
                    Validators.mostrarNotificacion(`Error al cargar ${dataTypes[index]}`, 'error');
                }
            });

            this.loadStats();
        } catch (error) {
            console.error('Error crítico cargando datos iniciales:', error);
            Validators.mostrarNotificacion('Error al cargar los datos iniciales', 'error');
        }
    }

    async loadMenus() {
        try {
            this.menus = await ApiClient.get('/menuFijos');
        } catch (error) {
            console.error('Error loading menus:', error);
            this.menus = [];
        }
    }

    async loadElementos() {
        try {
            this.elementos = await ApiClient.get('/elementoMenus');
        } catch (error) {
            console.error('Error loading elementos:', error);
            this.elementos = [];
        }
    }

    async loadProgramaciones() {
        try {
            this.programaciones = await ApiClient.get('/programacionMenus');
        } catch (error) {
            console.error('Error loading programaciones:', error);
            this.programaciones = [];
        }
    }

    async loadTareas() {
        try {
            this.tareas = await ApiClient.get('/tareas');
        } catch (error) {
            console.error('Error loading tareas:', error);
            this.tareas = [];
        }
    }

    async loadUsuarios() {
        try {
            this.usuarios = await ApiClient.get('/usuarios');
        } catch (error) {
            console.error('Error loading usuarios:', error);
            this.usuarios = [];
        }
    }

    showSection(sectionName) {
        
        // Ocultar todas las secciones primero
        document.querySelectorAll('.content-section').forEach(section => {
            section.style.display = 'none';
        });

        const section = document.getElementById(`${sectionName}-section`);
        if (!section) {
            console.error('Sección no encontrada:', sectionName);
            return;
        }

        // Verificar permisos antes de mostrar secciones restringidas
        if ((sectionName === 'users' || sectionName === 'menus') && this.currentUser.rol !== 'ADMIN') {
            return;
        }

        if (sectionName === 'tasks' && !['ADMIN', 'JEFE'].includes(this.currentUser.rol)) {
            return;
        }

    // Mostrar la sección
    section.style.display = 'block';
            
        // Actualizar el contenido según la sección
        try {
            switch(sectionName) {
                case 'dashboard':
                    this.loadStats();
                    this.renderTodayTasks();
                    break;
                case 'menus':
                    this.renderMenus();
                    break;
                case 'tasks':
                    this.renderTareas();
                    break;
                case 'my-tasks':
                    this.renderMyTasks();
                    break;
                case 'users':
                    this.renderUsuarios();
                    break;
                case 'history':
                    this.renderHistory();
                    break;
            }
        } catch (error) {
            console.error('Error al renderizar sección:', sectionName, error);
            Validators.mostrarNotificacion('Error al cargar la sección', 'error');
        }
    }

    showMenuElements(menuId) {
        this.currentMenuId = menuId;
        const menu = this.menus.find(m => m.idMenu === menuId);
        
        document.querySelectorAll('.content-section').forEach(section => {
            section.style.display = 'none';
        });

        const section = document.getElementById('menu-elements-section');
        section.style.display = 'block';
        
        document.getElementById('menu-elements-title').textContent = `Elementos del Menú: ${menu.nombre}`;
        this.renderMenuElements(menuId);
    }

    loadStats() {
        const totalTareas = this.tareas.length;
        const pendientes = this.tareas.filter(t => t.estado === 'PENDIENTE').length;
        const completadas = this.tareas.filter(t => t.estado === 'COMPLETADO').length;
        const misTareas = this.tareas.filter(t => t.empleado === this.currentUser.idUsuario).length;

        document.getElementById('stats-cards').innerHTML = `
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="stat-number">${totalTareas}</div>
                    <div class="stat-label">Total Tareas</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="stat-number">${pendientes}</div>
                    <div class="stat-label">Pendientes</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="stat-number">${completadas}</div>
                    <div class="stat-label">Completadas</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="stat-number">${misTareas}</div>
                    <div class="stat-label">Mis Tareas</div>
                </div>
            </div>
        `;
    }

    renderTodayTasks() {
        const container = document.getElementById('today-tasks');
        const today = DateUtils.getToday();
        
        const todayTasks = this.tareas.filter(task => {
            const programacion = this.getProgramacion(task.programacion);
            return programacion && programacion.fecha === today;
        });

        if (todayTasks.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay tareas para hoy.</p>';
            return;
        }

        container.innerHTML = todayTasks.map(task => this.renderTaskItem(task)).join('');
    }

    renderMenus() {
        const container = document.getElementById('menus-list');
        
        if (this.menus.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay menús registrados.</p>';
            return;
        }

        container.innerHTML = this.menus.map(menu => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h5 class="card-title">${menu.nombre}</h5>
                            <p class="card-text">${menu.descripcion || 'Sin descripción'}</p>
                            <small class="text-muted">ID: ${menu.idMenu}</small>
                        </div>
                        <div>
                            <button class="btn btn-sm btn-outline-primary" onclick="dashboard.showMenuElements(${menu.idMenu})">
                                <i class="bi bi-eye"></i> Ver Elementos
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderMenuElements(menuId) {
        const container = document.getElementById('menu-elements-list');
        const elementosMenu = this.elementos.filter(e => e.menu === menuId);
        
        if (elementosMenu.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay elementos en este menú.</p>';
            return;
        }

        container.innerHTML = `
            <div class="elements-grid">
                ${elementosMenu.map(elemento => `
                    <div class="element-card">
                        <h6 class="card-title">${elemento.nombre}</h6>
                        <span class="badge element-type-badge bg-${this.getElementTypeColor(elemento.tipo)}">
                            ${this.formatTipoElemento(elemento.tipo)}
                        </span>
                        ${elemento.descripcion ? `<p class="card-text mt-2">${elemento.descripcion}</p>` : ''}
                        <small class="text-muted">ID: ${elemento.idElemento}</small>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderTareas() {
        const container = document.getElementById('tasks-list');
        
        if (this.tareas.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay tareas registradas.</p>';
            return;
        }

        container.innerHTML = this.tareas.map(tarea => this.renderTaskItem(tarea, true)).join('');
    }

    renderMyTasks() {
        const container = document.getElementById('my-tasks-list');
        const myTasks = this.tareas.filter(tarea => tarea.empleado === this.currentUser.idUsuario);
        
        if (myTasks.length === 0) {
            container.innerHTML = '<p class="text-muted">No tienes tareas asignadas.</p>';
            return;
        }

        container.innerHTML = myTasks.map(tarea => this.renderTaskItem(tarea, false)).join('');
    }

    renderTaskItem(tarea, showActions = false) {
        const elemento = this.getElemento(tarea.elemento);
        const programacion = this.getProgramacion(tarea.programacion);
        const empleado = this.getUsuario(tarea.empleado);
        const menu = programacion ? this.getMenu(programacion.menu) : null;
        
        return `
            <div class="task-item task-${tarea.estado?.toLowerCase() || 'pendiente'}">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${elemento?.nombre || 'Elemento no encontrado'}</h6>
                        <p class="mb-1 text-muted">${tarea.observaciones || 'Sin observaciones'}</p>
                        <small class="text-muted">
                            <strong>Menú:</strong> ${menu?.nombre || 'No asignado'} | 
                            <strong>Fecha:</strong> ${programacion?.fecha ? DateUtils.formatDate(programacion.fecha) : 'No asignada'} |
                            <strong>Empleado:</strong> ${empleado?.nombre || 'No asignado'}
                        </small>
                        ${tarea.fechaAsignacion ? `
                        <br><small class="text-muted">
                            <strong>Asignada:</strong> ${DateUtils.formatDateTime(tarea.fechaAsignacion)}
                        </small>
                        ` : ''}
                    </div>
                    <div class="text-end">
                        <span class="badge task-badge bg-${this.getStatusColor(tarea.estado)}">
                            ${tarea.estado || 'PENDIENTE'}
                        </span>
                        ${showActions && (typeof AuthManager.canManageTasks === 'function' ? AuthManager.canManageTasks() : (typeof AuthManager.isJefe === 'function' && AuthManager.isJefe())) ? `
                        <div class="mt-2 action-buttons">
                            <button class="btn btn-sm btn-outline-primary" onclick="dashboard.editTarea(${tarea.idTarea})">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning" onclick="dashboard.cancelTarea(${tarea.idTarea})" ${tarea.estado === 'CANCELADO' ? 'disabled' : ''}>
                                <i class="bi bi-x-circle"></i>
                            </button>
                        </div>
                        ` : ''}
                        ${!showActions && (typeof AuthManager.isEmpleado === 'function' ? AuthManager.isEmpleado() : this.currentUser.rol === 'EMPLEADO') ? `
                        <div class="mt-2">
                            <select class="form-select form-select-sm" onchange="dashboard.updateTaskStatus(${tarea.idTarea}, this.value)">
                                <option value="PENDIENTE" ${tarea.estado === 'PENDIENTE' ? 'selected' : ''}>Pendiente</option>
                                <option value="EN_PROGRESO" ${tarea.estado === 'EN_PROGRESO' ? 'selected' : ''}>En Progreso</option>
                                <option value="COMPLETADO" ${tarea.estado === 'COMPLETADO' ? 'selected' : ''}>Completado</option>
                                <option value="CANCELADO" ${tarea.estado === 'CANCELADO' ? 'selected' : ''}>Cancelado</option>
                            </select>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    async cancelTarea(tareaId) {
        if (!confirm('¿Estás seguro de que quieres cancelar esta tarea?')) return;

        try {
            const tarea = this.tareas.find(t => t.idTarea === tareaId);
            const tareaData = {
                ...tarea,
                estado: 'CANCELADO'
            };

            await ApiClient.put(`/tareas/${tareaId}`, tareaData);
            Validators.mostrarNotificacion('Tarea cancelada exitosamente', 'success');
            await this.loadTareas();
            this.renderTareas();
            this.renderMyTasks();
            this.loadStats();
        } catch (error) {
            console.error('Error canceling tarea:', error);
            Validators.mostrarNotificacion('Error al cancelar la tarea', 'error');
        }
    }

    renderUsuarios() {
        const container = document.getElementById('users-list');
        // Filtrar usuarios activos e inactivos
        const usuariosActivos = this.usuarios.filter(u => u.activo);
        const usuariosInactivos = this.usuarios.filter(u => !u.activo);
        
        if (this.usuarios.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay usuarios registrados.</p>';
            return;
        }

        let html = '<h5 class="mb-3">Usuarios Activos</h5>';
        
        if (usuariosActivos.length === 0) {
            html += '<p class="text-muted">No hay usuarios activos.</p>';
        } else {
            html += usuariosActivos.map(usuario => this.renderUsuarioItem(usuario)).join('');
        }
        
        html += '<h5 class="mb-3 mt-4">Usuarios Inactivos</h5>';
        
        if (usuariosInactivos.length === 0) {
            html += '<p class="text-muted">No hay usuarios inactivos.</p>';
        } else {
            html += usuariosInactivos.map(usuario => this.renderUsuarioItem(usuario)).join('');
        }

        container.innerHTML = html;
    }

    renderUsuarioItem(usuario) {
        return `
            <div class="card mb-3 ${usuario.activo ? '' : 'opacity-75'}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h5 class="card-title">${usuario.nombre}</h5>
                            <p class="card-text mb-2">
                                <span class="badge ${this.getRoleBadgeColor(usuario.rol)}">${usuario.rol}</span>
                                <span class="badge ${usuario.activo ? 'bg-success' : 'bg-secondary'}">
                                    ${usuario.activo ? 'Activo' : 'Inactivo'}
                                </span>
                            </p>
                            <p class="mb-1">
                                <strong>Identificación:</strong> ${usuario.tipoiden} ${usuario.numeroiden}<br>
                                <strong>Teléfono:</strong> ${usuario.telefono || 'No registrado'}<br>
                                <strong>Email:</strong> ${usuario.email || 'No registrado'}
                            </p>
                        </div>
                        ${typeof AuthManager.canManageUsers === 'function' ? (AuthManager.canManageUsers() ? `
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-outline-primary" onclick="dashboard.editUsuario(${usuario.idUsuario})">
                                <i class="bi bi-pencil"></i> Editar
                            </button>
                            ${usuario.activo ? `
                            <button class="btn btn-sm btn-outline-warning" onclick="dashboard.deactivateUsuario(${usuario.idUsuario})">
                                <i class="bi bi-person-dash"></i> Desactivar
                            </button>
                            ` : `
                            <button class="btn btn-sm btn-outline-success" onclick="dashboard.activateUsuario(${usuario.idUsuario})">
                                <i class="bi bi-person-check"></i> Activar
                            </button>
                            `}
                        </div>
                        ` : '') : (typeof AuthManager.isJefe === 'function' && AuthManager.isJefe() ? `
                        <div>
                            <button class="btn btn-sm btn-outline-primary" onclick="dashboard.editUsuario(${usuario.idUsuario})">
                                <i class="bi bi-pencil"></i> Editar
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="dashboard.deleteUsuario(${usuario.idUsuario})">
                                <i class="bi bi-trash"></i> Eliminar
                            </button>
                        </div>
                        ` : '')}
                    </div>
                </div>
            </div>
        `;
    }

    getRoleBadgeColor(rol) {
        switch(rol) {
            case 'ADMIN': return 'bg-dark';
            case 'JEFE': return 'bg-warning';
            case 'EMPLEADO': return 'bg-info';
            default: return 'bg-secondary';
        }
    }

    async deactivateUsuario(usuarioId) {
        if (!confirm('¿Estás seguro de que quieres desactivar este usuario? El usuario no podrá acceder al sistema.')) return;

        try {
            const usuarioActual = await ApiClient.get(`/usuarios/${usuarioId}`);
            const usuarioData = {
                ...usuarioActual,
                activo: false
            };

            await ApiClient.put(`/usuarios/${usuarioId}`, usuarioData);
            Validators.mostrarNotificacion('Usuario desactivado exitosamente', 'success');
            await this.loadUsuarios();
            this.renderUsuarios();
        } catch (error) {
            console.error('Error deactivating usuario:', error);
            Validators.mostrarNotificacion('Error al desactivar el usuario', 'error');
        }
    }

    async activateUsuario(usuarioId) {
        if (!confirm('¿Estás seguro de que quieres activar este usuario? El usuario podrá acceder al sistema nuevamente.')) return;

        try {
            const usuarioActual = await ApiClient.get(`/usuarios/${usuarioId}`);
            const usuarioData = {
                ...usuarioActual,
                activo: true
            };

            await ApiClient.put(`/usuarios/${usuarioId}`, usuarioData);
            Validators.mostrarNotificacion('Usuario activado exitosamente', 'success');
            await this.loadUsuarios();
            this.renderUsuarios();
        } catch (error) {
            console.error('Error activating usuario:', error);
            Validators.mostrarNotificacion('Error al activar el usuario', 'error');
        }
    }

    renderHistory() {
        const container = document.getElementById('history-list');
        // Asegurar que el select de empleados esté poblado y mantenga la selección actual
        this.renderEmployeeFilter();
        const fechaFiltro = document.getElementById('history-date').value;
        const empleadoFiltro = document.getElementById('history-employee').value;

        let filteredTareas = this.tareas.filter(tarea => 
            tarea.estado === 'COMPLETADO' || tarea.estado === 'CANCELADO'
        );

        if (fechaFiltro) {
            filteredTareas = filteredTareas.filter(tarea => {
                const programacion = this.getProgramacion(tarea.programacion);
                return programacion && programacion.fecha === fechaFiltro;
            });
        }

        if (empleadoFiltro) {
            filteredTareas = filteredTareas.filter(tarea => tarea.empleado == empleadoFiltro);
        }

        if (filteredTareas.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay historial de tareas con los filtros seleccionados.</p>';
            return;
        }

        container.innerHTML = filteredTareas.map(tarea => this.renderTaskItem(tarea)).join('');
    }

    renderEmployeeFilter() {
        const container = document.getElementById('history-employee');
        if (!container) return;
        // Guardar selección previa para restaurarla después de repoblar
        const previousValue = container.value;
        const empleados = this.usuarios.filter(u => u.rol === 'EMPLEADO');
        
        container.innerHTML = `
            <option value="">Todos los empleados</option>
            ${empleados.map(emp => `
                <option value="${emp.idUsuario}">${emp.nombre}</option>
            `).join('')}
        `;

        // Restaurar la selección previa si existe entre las opciones; por defecto queda "" (Todos)
        if (previousValue) {
            const optionExists = Array.from(container.options).some(opt => opt.value === previousValue);
            if (optionExists) {
                container.value = previousValue;
            }
        }
    }

    // Helper methods
    getMenu(menuId) {
        return this.menus.find(m => m.idMenu === menuId);
    }

    getElemento(elementoId) {
        return this.elementos.find(e => e.idElemento === elementoId);
    }

    getProgramacion(programacionId) {
        return this.programaciones.find(p => p.idProgramacion === programacionId);
    }

    getUsuario(usuarioId) {
        return this.usuarios.find(u => u.idUsuario === usuarioId);
    }

    getStatusColor(status) {
        const colors = {
            'PENDIENTE': 'warning',
            'EN_PROGRESO': 'info',
            'COMPLETADO': 'success',
            'CANCELADO': 'danger'
        };
        return colors[status] || 'secondary';
    }

    getElementTypeColor(tipo) {
        const colors = {
            'PROTEINA': 'danger',
            'GUARNICION_CARBO': 'warning',
            'GUARNICION_VERDURA': 'success',
            'SOPA': 'info',
            'BEBIDA': 'primary',
            'POSTRE': 'secondary',
            'OTRO': 'dark'
        };
        return colors[tipo] || 'secondary';
    }

    formatTipoElemento(tipo) {
        const names = {
            'PROTEINA': 'Proteína',
            'GUARNICION_CARBO': 'Guarnición Carbohidrato',
            'GUARNICION_VERDURA': 'Guarnición Verdura',
            'SOPA': 'Sopa',
            'BEBIDA': 'Bebida',
            'POSTRE': 'Postre',
            'OTRO': 'Otro'
        };
        return names[tipo] || tipo;
    }

    // Verificar si un elemento ya está asignado en una programación
    isElementoAlreadyAssigned(elementoId, programacionId, excludeTareaId = null) {
        return this.tareas.some(tarea => 
            tarea.elemento === elementoId && 
            tarea.programacion === programacionId && 
            tarea.idTarea !== excludeTareaId
        );
    }

    // CRUD Operations for JEFE
    async showTareaModal(tareaId = null) {
        const tarea = tareaId ? this.tareas.find(t => t.idTarea === tareaId) : null;
        
        const modalHtml = `
            <div class="modal fade" id="tareaModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${tarea ? 'Editar Tarea' : 'Nueva Tarea'}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="tareaForm">
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="tarea-programacion" class="form-label">Programación *</label>
                                        <select class="form-select" id="tarea-programacion" required>
                                            <option value="">Seleccionar programación...</option>
                                            ${this.programaciones.map(p => `
                                                <option value="${p.idProgramacion}" ${tarea?.programacion === p.idProgramacion ? 'selected' : ''}>
                                                    ${DateUtils.formatDate(p.fecha)} - ${this.getMenuName(p.menu)}
                                                </option>
                                            `).join('')}
                                        </select>
                                        <div class="form-text">Selecciona la fecha y menú programado</div>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="tarea-empleado" class="form-label">Empleado *</label>
                                        <select class="form-select" id="tarea-empleado" required>
                                            <option value="">Seleccionar empleado...</option>
                                            ${this.usuarios.filter(u => u.rol === 'EMPLEADO' && u.activo).map(u => `
                                                <option value="${u.idUsuario}" ${tarea?.empleado === u.idUsuario ? 'selected' : ''}>
                                                    ${u.nombre}
                                                </option>
                                            `).join('')}
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-12 mb-3">
                                        <label for="tarea-elemento" class="form-label">Elemento del Menú *</label>
                                        <select class="form-select" id="tarea-elemento" required>
                                            <option value="">Primero selecciona una programación...</option>
                                        </select>
                                        <div class="form-text" id="elemento-help">Los elementos disponibles se cargan según la programación seleccionada</div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="tarea-estado" class="form-label">Estado *</label>
                                        <select class="form-select" id="tarea-estado" required>
                                            <option value="PENDIENTE" ${tarea?.estado === 'PENDIENTE' ? 'selected' : ''}>Pendiente</option>
                                            <option value="EN_PROGRESO" ${tarea?.estado === 'EN_PROGRESO' ? 'selected' : ''}>En Progreso</option>
                                            <option value="COMPLETADO" ${tarea?.estado === 'COMPLETADO' ? 'selected' : ''}>Completado</option>
                                            <option value="CANCELADO" ${tarea?.estado === 'CANCELADO' ? 'selected' : ''}>Cancelado</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label for="tarea-observaciones" class="form-label">Observaciones</label>
                                    <textarea class="form-control" id="tarea-observaciones" rows="3" placeholder="Observaciones adicionales...">${tarea?.observaciones || ''}</textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="dashboard.${tarea ? 'updateTarea' : 'createTarea'}()">
                                ${tarea ? 'Actualizar' : 'Crear'} Tarea
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml, tareaId);
        
        // Configurar evento para cargar elementos cuando se seleccione programación
        const programacionSelect = document.getElementById('tarea-programacion');
        programacionSelect.addEventListener('change', () => this.loadElementosForProgramacion(programacionSelect.value, tarea?.elemento));
        
        // Si estamos editando, cargar los elementos para la programación actual
        if (tarea) {
            this.loadElementosForProgramacion(tarea.programacion, tarea.elemento);
        }
    }

    async loadElementosForProgramacion(programacionId, elementoSeleccionado = null) {
        const elementoSelect = document.getElementById('tarea-elemento');
        const elementoHelp = document.getElementById('elemento-help');
        
        if (!programacionId) {
            elementoSelect.innerHTML = '<option value="">Primero selecciona una programación...</option>';
            elementoHelp.textContent = 'Los elementos disponibles se cargan según la programación seleccionada';
            return;
        }

        const programacion = this.getProgramacion(parseInt(programacionId));
        if (!programacion) {
            elementoSelect.innerHTML = '<option value="">Programación no encontrada</option>';
            return;
        }

        const elementosDisponibles = this.elementos.filter(e => e.menu === programacion.menu);
        
        if (elementosDisponibles.length === 0) {
            elementoSelect.innerHTML = '<option value="">No hay elementos disponibles para este menú</option>';
            elementoHelp.textContent = 'No se encontraron elementos para el menú seleccionado';
            return;
        }

        let optionsHTML = '<option value="">Seleccionar elemento...</option>';
        elementosDisponibles.forEach(elemento => {
            const yaAsignado = this.isElementoAlreadyAssigned(elemento.idElemento, programacionId, this.currentEditId);
            const selected = elementoSeleccionado === elemento.idElemento ? 'selected' : '';
            const disabled = yaAsignado && !selected ? 'disabled' : '';
            const asignadoText = yaAsignado && !selected ? ' (Ya asignado)' : '';
            
            optionsHTML += `<option value="${elemento.idElemento}" ${selected} ${disabled}>
                ${elemento.nombre} - ${this.formatTipoElemento(elemento.tipo)}${asignadoText}
            </option>`;
        });

        elementoSelect.innerHTML = optionsHTML;
        elementoHelp.textContent = `Elementos del menú "${this.getMenuName(programacion.menu)}". Los elementos ya asignados aparecen deshabilitados.`;
    }

    async createTarea() {
        const programacion = document.getElementById('tarea-programacion').value;
        const elemento = document.getElementById('tarea-elemento').value;
        const empleado = document.getElementById('tarea-empleado').value;
        const estado = document.getElementById('tarea-estado').value;
        const observaciones = document.getElementById('tarea-observaciones').value;
        const fechaAsignacion = DateUtils.getNow();

        if (!programacion || !elemento || !empleado || !estado) {
            Validators.mostrarNotificacion('Todos los campos requeridos deben ser completados', 'error');
            return;
        }

        if (!await Validators.validarFormularioTarea()) {
            return;
        }

        // Verificar si el elemento ya está asignado
        if (this.isElementoAlreadyAssigned(parseInt(elemento), parseInt(programacion))) {
            Validators.mostrarNotificacion('Este elemento ya está asignado en la programación seleccionada', 'error');
            return;
        }

        const tareaData = {
            programacion: parseInt(programacion),
            elemento: parseInt(elemento),
            empleado: parseInt(empleado),
            estado: estado,
            observaciones: observaciones,
            jefe: this.currentUser.idUsuario
        };

        try {
            // Enviar email de notificación
            await ApiClient.post('/tareas', tareaData);
            Validators.mostrarNotificacion('Tarea creada exitosamente', 'success');
            
            const empleadoObj = this.getUsuario(parseInt(empleado));
            const elementoObj = this.getElemento(parseInt(elemento));
            const programacionObj = this.getProgramacion(parseInt(programacion));
            const menuObj = this.getMenu(programacionObj.menu);
            
            if (empleadoObj.email) {
                const emailResult = await EmailService.sendTaskAssignmentEmail(
                    empleadoObj.email,
                    empleadoObj.nombre,
                    {
                        elementoNombre: elementoObj.nombre,
                        elementoTipo: this.formatTipoElemento(elementoObj.tipo),
                        fecha: DateUtils.formatDate(programacionObj.fecha),
                        menuNombre: menuObj.nombre,
                        observaciones: observaciones
                    }
                );
                
                if (!emailResult.success) {
                    console.warn(emailResult.message);
                }
            }

            
            this.closeModal();
            await this.loadTareas();
            this.renderTareas();
            this.renderMyTasks();
            this.loadStats();
        } catch (error) {
            console.error('Error creando tarea:', error);
            Validators.mostrarNotificacion('Error al crear la tarea', 'error');
        }
    }

    async updateTarea() {
        const tareaId = this.currentEditId;
        const programacion = document.getElementById('tarea-programacion').value;
        const elemento = document.getElementById('tarea-elemento').value;
        const empleado = document.getElementById('tarea-empleado').value;
        const estado = document.getElementById('tarea-estado').value;
        const observaciones = document.getElementById('tarea-observaciones').value;
        const fechaAsignacion = DateUtils.getNow();

        if (!programacion || !elemento || !empleado || !estado) {
            Validators.mostrarNotificacion('Todos los campos requeridos deben ser completados', 'error');
            return;
        }

        if (!await Validators.validarFormularioTarea()) {
            return;
        }

        // Verificar si el elemento ya está asignado (excluyendo la tarea actual)
        if (this.isElementoAlreadyAssigned(parseInt(elemento), parseInt(programacion), tareaId)) {
            Validators.mostrarNotificacion('Este elemento ya está asignado en la programación seleccionada', 'error');
            return;
        }

        const tareaData = {
            programacion: parseInt(programacion),
            elemento: parseInt(elemento),
            empleado: parseInt(empleado),
            estado: estado,
            observaciones: observaciones,
            jefe: this.currentUser.idUsuario
        };

        if (fechaAsignacion) {
            tareaData.fechaAsignacion = fechaAsignacion + ':00Z';
        }

        try {
            await ApiClient.put(`/tareas/${tareaId}`, tareaData);
            Validators.mostrarNotificacion('Tarea actualizada exitosamente', 'success');
            this.closeModal();
            await this.loadTareas();
            this.renderTareas();
            this.renderMyTasks();
            this.loadStats();
        } catch (error) {
            console.error('Error updating tarea:', error);
            Validators.mostrarNotificacion('Error al actualizar la tarea', 'error');
        }
    }

    async deleteTarea(tareaId) {
        if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) return;

        try {
            await ApiClient.delete(`/tareas/${tareaId}`);
            Validators.mostrarNotificacion('Tarea eliminada exitosamente', 'success');
            await this.loadTareas();
            this.renderTareas();
            this.renderMyTasks();
            this.loadStats();
        } catch (error) {
            console.error('Error deleting tarea:', error);
            Validators.mostrarNotificacion('Error al eliminar la tarea', 'error');
        }
    }

    async updateTaskStatus(tareaId, nuevoEstado) {
        try {
            const tarea = this.tareas.find(t => t.idTarea === tareaId);
            if (!tarea) {
                throw new Error('Tarea no encontrada');
            }

            const tareaData = {
                ...tarea,
                estado: nuevoEstado
            };

            await ApiClient.put(`/tareas/${tareaId}`, tareaData);
            Validators.mostrarNotificacion('Estado de tarea actualizado', 'success');
            await this.loadTareas();
            this.renderMyTasks();
            this.loadStats();
        } catch (error) {
            console.error('Error updating task status:', error);
            Validators.mostrarNotificacion('Error al actualizar el estado de la tarea', 'error');
        }
    }

    async showUsuarioModal(usuarioId = null) {
        const usuario = usuarioId ? this.usuarios.find(u => u.idUsuario === usuarioId) : null;
        
        // Si el usuario actual es ADMIN, puede crear cualquier rol
        // Si es otro tipo de usuario, restringir opciones
        const canCreateAdmin = (typeof AuthManager.isAdmin === 'function' ? AuthManager.isAdmin() : this.currentUser.rol === 'ADMIN') && (!usuario || usuario.rol === 'ADMIN');
        
        const modalHtml = `
            <div class="modal fade" id="usuarioModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${usuario ? 'Editar Usuario' : 'Nuevo Usuario'}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="usuarioForm">
                                <div class="mb-3">
                                    <label for="usuario-nombre" class="form-label">Nombre *</label>
                                    <input type="text" class="form-control" id="usuario-nombre" 
                                           value="${usuario?.nombre || ''}" required>
                                </div>
                                <div class="mb-3">
                                    <label for="usuario-tipoiden" class="form-label">Tipo Identificación *</label>
                                    <select class="form-select" id="usuario-tipoiden" required>
                                        <option value="">Seleccionar...</option>
                                        <option value="CC" ${usuario?.tipoiden === 'CC' ? 'selected' : ''}>Cédula</option>
                                        <option value="CE" ${usuario?.tipoiden === 'CE' ? 'selected' : ''}>Cédula Extranjería</option>
                                        <option value="TI" ${usuario?.tipoiden === 'TI' ? 'selected' : ''}>Tarjeta Identidad</option>
                                        <option value="PASAPORTE" ${usuario?.tipoiden === 'PASAPORTE' ? 'selected' : ''}>Pasaporte</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label for="usuario-numeroiden" class="form-label">Número Identificación *</label>
                                    <input type="number" class="form-control" id="usuario-numeroiden"
                                           value="${usuario?.numeroiden || ''}" required>
                                </div>
                                <div class="mb-3">
                                    <label for="usuario-email" class="form-label">Email</label>
                                    <input type="email" class="form-control" id="usuario-email"
                                           value="${usuario?.email || ''}">
                                    <div class="form-text">Para enviar notificaciones de tareas</div>
                                </div>
                                <div class="mb-3">
                                    <label for="usuario-telefono" class="form-label">Teléfono</label>
                                    <input type="tel" class="form-control" id="usuario-telefono"
                                           value="${usuario?.telefono || ''}">
                                </div>
                                <div class="mb-3">
                                    <label for="usuario-rol" class="form-label">Rol *</label>
                                    <select class="form-select" id="usuario-rol" required>
                                        <option value="">Seleccionar...</option>
                                        <option value="EMPLEADO" ${usuario?.rol === 'EMPLEADO' ? 'selected' : ''}>Empleado</option>
                                        <option value="JEFE" ${usuario?.rol === 'JEFE' ? 'selected' : ''}>Jefe</option>
                                        ${canCreateAdmin ? `<option value="ADMIN" ${usuario?.rol === 'ADMIN' ? 'selected' : ''}>Administrador</option>` : ''}
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label for="usuario-activo" class="form-label">Estado *</label>
                                    <select class="form-select" id="usuario-activo" required>
                                        <option value="true" ${usuario?.activo ? 'selected' : ''}>Activo</option>
                                        <option value="false" ${!usuario?.activo ? 'selected' : ''}>Inactivo</option>
                                    </select>
                                </div>
                                ${!usuario ? `
                                <div class="mb-3">
                                    <label for="usuario-password" class="form-label">Contraseña *</label>
                                    <input type="password" class="form-control" id="usuario-password" required>
                                    <div class="form-text">Mínimo 6 caracteres</div>
                                </div>
                                ` : ''}
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="dashboard.${usuario ? 'updateUsuario' : 'createUsuario'}()">
                                ${usuario ? 'Actualizar' : 'Crear'} Usuario
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml, usuarioId);
        
        setTimeout(() => {
            Validators.inicializarTelefonoInternacional();
        }, 100);
    }

    async createUsuario() {
        // Primero validar el formulario completo
        if (!await Validators.validarFormularioUsuario()) {
            return;
        }
        
        const nombre = document.getElementById('usuario-nombre').value;
        const tipoiden = document.getElementById('usuario-tipoiden').value;
        const numeroiden = document.getElementById('usuario-numeroiden').value;
        const email = document.getElementById('usuario-email').value.trim(); // .trim() para limpiar espacios
        const telefono = document.getElementById('usuario-telefono').value;
        const rol = document.getElementById('usuario-rol').value;
        const activo = document.getElementById('usuario-activo').value === 'true';
        const password = document.getElementById('usuario-password').value;
        
        // Validaciones adicionales por si acaso
        if (!nombre || !tipoiden || !numeroiden || !rol || !password) {
            Validators.mostrarNotificacion('Todos los campos requeridos deben ser completados', 'error');
            return;
        }
        
        // Validar email solo si tiene contenido
        if (email && !Validators.validarEmail(email)) {
            Validators.mostrarNotificacion('El formato del email no es válido', 'error');
            return;
        }
        
        if (password.length < 6) {
            Validators.mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'error');
            return;
        }
        
        try {
            const usuarioData = {
                nombre,
                tipoiden,
                numeroiden: parseInt(numeroiden),
                email: email,
                telefono: telefono || null,
                rol,
                activo,
                contra: password
            };
            
            
            
            await ApiClient.post('/usuarios', usuarioData);
            
            // Enviar email de bienvenida solo si tiene email válido
            if (email && Validators.validarEmail(email)) {
                const emailResult = await EmailService.sendWelcomeEmail(email, nombre, numeroiden);
                if (!emailResult.success) {
                    console.warn('Email no enviado:', emailResult.message);
                    }
            }
            
            Validators.mostrarNotificacion('Usuario creado exitosamente', 'success');
            this.closeModal();
            await this.loadUsuarios();
            this.renderUsuarios();
        } catch (error) {
            console.error('Error creating usuario:', error);
            Validators.mostrarNotificacion('Error al crear el usuario: ' + error.message, 'error');
        }
    }

    async updateUsuario() {
        // Primero validar el formulario completo
        if (!await Validators.validarFormularioUsuario()) {
            return;
        }

        const usuarioId = this.currentEditId;
        const nombre = document.getElementById('usuario-nombre').value;
        const tipoiden = document.getElementById('usuario-tipoiden').value;
        const numeroiden = document.getElementById('usuario-numeroiden').value;
        const email = document.getElementById('usuario-email').value;
        const telefono = document.getElementById('usuario-telefono').value;
        const rol = document.getElementById('usuario-rol').value;
        const activo = document.getElementById('usuario-activo').value === 'true';

        // Validaciones adicionales
        if (!nombre || !tipoiden || !numeroiden || !rol) {
            Validators.mostrarNotificacion('Todos los campos requeridos deben ser completados', 'error');
            return;
        }

        if (email && !Validators.validarEmail(email)) {
            Validators.mostrarNotificacion('El formato del email no es válido', 'error');
            return;
        }

        try {
            const usuarioActual = await ApiClient.get(`/usuarios/${usuarioId}`);
            
            const usuarioData = {
                ...usuarioActual,
                nombre,
                tipoiden,
                numeroiden: parseInt(numeroiden),
                email: email || null,
                telefono: telefono || null,
                rol,
                activo
            };

            

            await ApiClient.put(`/usuarios/${usuarioId}`, usuarioData);
            Validators.mostrarNotificacion('Usuario actualizado exitosamente', 'success');
            this.closeModal();
            await this.loadUsuarios();
            this.renderUsuarios();
        } catch (error) {
            console.error('Error updating usuario:', error);
            Validators.mostrarNotificacion('Error al actualizar el usuario: ' + error.message, 'error');
        }
    }

    async deleteUsuario(usuarioId) {
        if (!confirm('¿Estás seguro de que quieres eliminar este usuario?')) return;

        try {
            await ApiClient.delete(`/usuarios/${usuarioId}`);
            Validators.mostrarNotificacion('Usuario eliminado exitosamente', 'success');
            await this.loadUsuarios();
            this.renderUsuarios();
        } catch (error) {
            console.error('Error deleting usuario:', error);
            Validators.mostrarNotificacion('Error al eliminar el usuario', 'error');
        }
    }

    // Helper para obtener nombre del menú
    getMenuName(menuId) {
        const menu = this.getMenu(menuId);
        return menu ? menu.nombre : 'Menú no encontrado';
    }

    // Modal utilities
    showModal(html, editId = null) {
        this.currentEditId = editId;
        
        // Remove existing modal
        const existingModal = document.querySelector('.modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add new modal
        document.body.insertAdjacentHTML('beforeend', html);
        const modal = new bootstrap.Modal(document.getElementById(html.match(/id="([^"]*)"/)[1]));
        modal.show();
        
        // Remove modal on hide
        modal._element.addEventListener('hidden.bs.modal', () => {
            modal._element.remove();
            this.currentEditId = null;
        });
    }

    closeModal() {
        const modal = bootstrap.Modal.getInstance(document.querySelector('.modal.show'));
        if (modal) {
            modal.hide();
        }
    }

    // Edit methods
    editTarea(tareaId) { this.showTareaModal(tareaId); }
    editUsuario(usuarioId) { this.showUsuarioModal(usuarioId); }
}

// Inicializar el dashboard
const dashboard = new DashboardApp();
window.dashboard = dashboard;