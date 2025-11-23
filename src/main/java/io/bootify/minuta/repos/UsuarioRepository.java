package io.bootify.minuta.repos;

import io.bootify.minuta.domain.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    boolean existsByNumeroiden(Integer numeroiden);
    Optional<Usuario> findByNumeroiden(Integer numeroiden);
}
    