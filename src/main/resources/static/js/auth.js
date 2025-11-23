class AuthApp {
    constructor() {
        this.recoveryData = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkAuthStatus();
    }

    bindEvents() {
        // Navegación entre formularios
        document.getElementById('show-recovery')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showRecoveryForm();
        });

        document.getElementById('show-login-from-recovery')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        document.getElementById('back-to-step-1')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showRecoveryStep1();
        });

        document.getElementById('back-to-login-from-password')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        // Form submissions
        document.getElementById('loginForm')?.addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('recoveryInitForm')?.addEventListener('submit', (e) => this.handleRecoveryInit(e));
        document.getElementById('recoveryVerifyForm')?.addEventListener('submit', (e) => this.handleRecoveryVerify(e));
        document.getElementById('recoveryPasswordForm')?.addEventListener('submit', (e) => this.handleRecoveryPassword(e));
    }


    showLoginForm() {
        this.hideAllForms();
        document.getElementById('login-form').classList.add('active');
        this.recoveryData = {};
        Validators.limpiarValidacionesFormulario('loginForm');
    }

    showRecoveryForm() {
        this.hideAllForms();
        document.getElementById('recovery-form').classList.add('active');
        this.showRecoveryStep1();
    }

    showRecoveryStep1() {
        document.getElementById('recovery-step-1').style.display = 'block';
        document.getElementById('recovery-step-2').style.display = 'none';
        document.getElementById('recovery-step-3').style.display = 'none';
        document.getElementById('recoveryInitForm').reset();
        Validators.limpiarValidacionesFormulario('recoveryInitForm');
        this.recoveryData = {};
    }

    showRecoveryStep2() {
        document.getElementById('recovery-step-1').style.display = 'none';
        document.getElementById('recovery-step-2').style.display = 'block';
        document.getElementById('recovery-step-3').style.display = 'none';
        document.getElementById('recoveryVerifyForm').reset();
        Validators.limpiarValidacionesFormulario('recoveryVerifyForm');
    }

    showRecoveryStep3() {
        document.getElementById('recovery-step-1').style.display = 'none';
        document.getElementById('recovery-step-2').style.display = 'none';
        document.getElementById('recovery-step-3').style.display = 'block';
        document.getElementById('recoveryPasswordForm').reset();
        Validators.limpiarValidacionesFormulario('recoveryPasswordForm');
    }

    hideAllForms() {
        document.getElementById('login-form').classList.remove('active');
        document.getElementById('recovery-form').classList.remove('active');
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const numeroIden = document.getElementById('login-numeroIden').value;
        const password = document.getElementById('login-password').value;

        if (!numeroIden || !password) {
            Validators.mostrarNotificacion('Por favor completa todos los campos', 'error');
            return;
        }

        const btn = e.target.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> Iniciando sesión...';
        btn.disabled = true;

        try {
            const response = await ApiClient.post('/auth/login', {
                numeroIden: parseInt(numeroIden),
                password: password
            });

            AuthManager.setCurrentUser(response);
            Validators.mostrarNotificacion('¡Bienvenido!', 'success');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);

        } catch (error) {
            console.error('Login error:', error);
            Validators.mostrarNotificacion('Error al iniciar sesión. Verifica tus credenciales.', 'error');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }

    async handleRecoveryInit(e) {
        e.preventDefault();
        
        if (!Validators.validarRecoveryStep1()) {
            return;
        }

        const numeroIden = document.getElementById('recovery-numeroiden').value;

        const btn = e.target.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> Verificando...';
        btn.disabled = true;

        try {
            const usuarios = await ApiClient.get('/usuarios');
            const usuario = usuarios.find(u => u.numeroiden === parseInt(numeroIden));

            if (!usuario) {
                throw new Error('Usuario no encontrado');
            }

            if (!usuario.activo) {
                throw new Error('Usuario inactivo');
            }

            if (!usuario.telefono) {
                throw new Error('No hay teléfono registrado');
            }

            this.recoveryData = {
                usuarioId: usuario.idUsuario,
                usuarioData: usuario,
                telefono: usuario.telefono,
                ultimosDigitos: usuario.telefono.slice(-4)
            };

            Validators.mostrarNotificacion('Usuario verificado. Verifica los últimos 4 dígitos de tu teléfono.', 'success');
            this.showRecoveryStep2();

        } catch (error) {
            console.error('Recovery init error:', error);
            Validators.mostrarNotificacion(error.message, 'error');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }

    async handleRecoveryVerify(e) {
        e.preventDefault();
        
        if (!Validators.validarRecoveryStep2()) {
            return;
        }

        const digitosIngresados = document.getElementById('recovery-phone-verification').value;

        if (digitosIngresados !== this.recoveryData.ultimosDigitos) {
            Validators.mostrarErrorCampo(
                document.getElementById('recovery-phone-verification'), 
                'Los dígitos no coinciden con el teléfono registrado'
            );
            return;
        }

        Validators.mostrarNotificacion('Teléfono verificado. Ahora puedes cambiar tu contraseña.', 'success');
        this.showRecoveryStep3();
    }

    async handleRecoveryPassword(e) {
        e.preventDefault();
        
        if (!Validators.validarRecoveryStep3()) {
            return;
        }

        const nuevaPassword = document.getElementById('recovery-new-password').value;

        const btn = e.target.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> Actualizando...';
        btn.disabled = true;

        try {
            const usuarioActual = await ApiClient.get(`/usuarios/${this.recoveryData.usuarioId}`);
            
            const datosActualizacion = {
                ...usuarioActual,
                contra: nuevaPassword
            };

            await ApiClient.put(`/usuarios/${this.recoveryData.usuarioId}`, datosActualizacion);
            
            Validators.mostrarNotificacion('¡Contraseña actualizada! Ahora puedes iniciar sesión.', 'success');
            
            setTimeout(() => {
                this.showLoginForm();
            }, 2000);

        } catch (error) {
            console.error('Password recovery error:', error);
            Validators.mostrarNotificacion('Error al actualizar la contraseña.', 'error');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }
}

new AuthApp();