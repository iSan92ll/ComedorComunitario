package io.bootify.minuta.repos;

import io.bootify.minuta.domain.Tarea;
import org.springframework.data.jpa.repository.JpaRepository;


public interface TareaRepository extends JpaRepository<Tarea, Integer> {

    Tarea findFirstByProgramacionIdProgramacion(Integer idProgramacion);

    Tarea findFirstByElementoIdElemento(Integer idElemento);

    Tarea findFirstByEmpleadoIdUsuario(Integer idUsuario);

    Tarea findFirstByJefeIdUsuario(Integer idUsuario);

}
