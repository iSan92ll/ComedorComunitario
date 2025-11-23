package io.bootify.minuta.service;

import io.bootify.minuta.domain.Usuario;
import io.bootify.minuta.events.BeforeDeleteUsuario;
import io.bootify.minuta.model.UsuarioDTO;
import io.bootify.minuta.repos.UsuarioRepository;
import io.bootify.minuta.util.NotFoundException;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final ApplicationEventPublisher publisher;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(final UsuarioRepository usuarioRepository, final ApplicationEventPublisher publisher, final PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.publisher = publisher;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UsuarioDTO> findAll() {
        final List<Usuario> usuarios = usuarioRepository.findAll(Sort.by("idUsuario"));
        return usuarios.stream()
                .map(usuario -> mapToDTO(usuario, new UsuarioDTO()))
                .toList();
    }

    public UsuarioDTO get(final Integer idUsuario) {
        return usuarioRepository.findById(idUsuario)
                .map(usuario -> mapToDTO(usuario, new UsuarioDTO()))
                .orElseThrow(NotFoundException::new);
    }

    public Integer create(final UsuarioDTO usuarioDTO) {
        final Usuario usuario = new Usuario();
        mapToEntity(usuarioDTO, usuario);
        return usuarioRepository.save(usuario).getIdUsuario();
    }

    public void update(final Integer idUsuario, final UsuarioDTO usuarioDTO) {
        final Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(NotFoundException::new);
        mapToEntity(usuarioDTO, usuario);
        usuarioRepository.save(usuario);
    }

    public void delete(final Integer idUsuario) {
        final Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(NotFoundException::new);
        publisher.publishEvent(new BeforeDeleteUsuario(idUsuario));
        usuarioRepository.delete(usuario);
    }

    private UsuarioDTO mapToDTO(final Usuario usuario, final UsuarioDTO usuarioDTO) {
        usuarioDTO.setIdUsuario(usuario.getIdUsuario());
        usuarioDTO.setNombre(usuario.getNombre());
        usuarioDTO.setTipoiden(usuario.getTipoiden());
        usuarioDTO.setNumeroiden(usuario.getNumeroiden());
        usuarioDTO.setRol(usuario.getRol());
        usuarioDTO.setActivo(usuario.getActivo());
        usuarioDTO.setTelefono(usuario.getTelefono());
        usuarioDTO.setEmail(usuario.getEmail());
        return usuarioDTO;
    }

    private Usuario mapToEntity(final UsuarioDTO usuarioDTO, final Usuario usuario) {
        usuario.setNombre(usuarioDTO.getNombre());
        usuario.setTipoiden(usuarioDTO.getTipoiden());
        usuario.setNumeroiden(usuarioDTO.getNumeroiden());
        usuario.setContra(usuarioDTO.getContra());
        usuario.setRol(usuarioDTO.getRol());
        usuario.setActivo(usuarioDTO.getActivo());
        usuario.setTelefono(usuarioDTO.getTelefono());
        usuario.setEmail(usuarioDTO.getEmail());

        if (usuarioDTO.getContra() != null && !usuarioDTO.getContra().isBlank()) {
            usuario.setContra(passwordEncoder.encode(usuarioDTO.getContra()));
        }
        return usuario;
    }

    public boolean numeroidenExists(final Integer numeroiden) {
        return usuarioRepository.existsByNumeroiden(numeroiden);
    }

}