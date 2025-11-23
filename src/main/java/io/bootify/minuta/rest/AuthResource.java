package io.bootify.minuta.rest;

import io.bootify.minuta.model.LoginRequest;
import io.bootify.minuta.model.LoginResponse;
import io.bootify.minuta.domain.Usuario;
import io.bootify.minuta.repos.UsuarioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthResource {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResource(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Integer numeroIden = request.getNumeroIden();

        Optional<Usuario> optionalUsuario = usuarioRepository.findByNumeroiden(numeroIden);

        if (optionalUsuario.isEmpty()) {
            return ResponseEntity.status(401).body("Usuario no encontrado.");
        }

        Usuario usuario = optionalUsuario.get();

        if (!passwordEncoder.matches(request.getPassword(), usuario.getContra())) {
            return ResponseEntity.status(401).body("Contraseña incorrecta.");
        }

        LoginResponse response = new LoginResponse(
                usuario.getIdUsuario(),
                usuario.getNombre(),
                usuario.getTipoiden(),
                usuario.getNumeroiden(),
                usuario.getActivo(),
                usuario.getTelefono(),
                usuario.getRol(),
                usuario.getEmail()
        );

        return ResponseEntity.ok(response);
    }
}

