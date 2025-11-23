package io.bootify.minuta.service;

import io.bootify.minuta.domain.ElementoMenu;
import io.bootify.minuta.domain.ProgramacionMenu;
import io.bootify.minuta.domain.Tarea;
import io.bootify.minuta.domain.Usuario;
import io.bootify.minuta.events.BeforeDeleteElementoMenu;
import io.bootify.minuta.events.BeforeDeleteProgramacionMenu;
import io.bootify.minuta.events.BeforeDeleteUsuario;
import io.bootify.minuta.model.TareaDTO;
import io.bootify.minuta.repos.ElementoMenuRepository;
import io.bootify.minuta.repos.ProgramacionMenuRepository;
import io.bootify.minuta.repos.TareaRepository;
import io.bootify.minuta.repos.UsuarioRepository;
import io.bootify.minuta.util.NotFoundException;
import io.bootify.minuta.util.ReferencedException;
import java.util.List;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;


@Service
public class TareaService {

    private final TareaRepository tareaRepository;
    private final ProgramacionMenuRepository programacionMenuRepository;
    private final ElementoMenuRepository elementoMenuRepository;
    private final UsuarioRepository usuarioRepository;

    public TareaService(final TareaRepository tareaRepository,
            final ProgramacionMenuRepository programacionMenuRepository,
            final ElementoMenuRepository elementoMenuRepository,
            final UsuarioRepository usuarioRepository) {
        this.tareaRepository = tareaRepository;
        this.programacionMenuRepository = programacionMenuRepository;
        this.elementoMenuRepository = elementoMenuRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<TareaDTO> findAll() {
        final List<Tarea> tareas = tareaRepository.findAll(Sort.by("idTarea"));
        return tareas.stream()
                .map(tarea -> mapToDTO(tarea, new TareaDTO()))
                .toList();
    }

    public TareaDTO get(final Integer idTarea) {
        return tareaRepository.findById(idTarea)
                .map(tarea -> mapToDTO(tarea, new TareaDTO()))
                .orElseThrow(NotFoundException::new);
    }

    public Integer create(final TareaDTO tareaDTO) {
        final Tarea tarea = new Tarea();
        mapToEntity(tareaDTO, tarea);
        return tareaRepository.save(tarea).getIdTarea();
    }

    public void update(final Integer idTarea, final TareaDTO tareaDTO) {
        final Tarea tarea = tareaRepository.findById(idTarea)
                .orElseThrow(NotFoundException::new);
        mapToEntity(tareaDTO, tarea);
        tareaRepository.save(tarea);
    }

    public void delete(final Integer idTarea) {
        final Tarea tarea = tareaRepository.findById(idTarea)
                .orElseThrow(NotFoundException::new);
        tareaRepository.delete(tarea);
    }

    private TareaDTO mapToDTO(final Tarea tarea, final TareaDTO tareaDTO) {
        tareaDTO.setIdTarea(tarea.getIdTarea());
        tareaDTO.setEstado(tarea.getEstado());
        tareaDTO.setObservaciones(tarea.getObservaciones());
        tareaDTO.setFechaAsignacion(tarea.getFechaAsignacion());
        tareaDTO.setProgramacion(tarea.getProgramacion() == null ? null : tarea.getProgramacion().getIdProgramacion());
        tareaDTO.setElemento(tarea.getElemento() == null ? null : tarea.getElemento().getIdElemento());
        tareaDTO.setEmpleado(tarea.getEmpleado() == null ? null : tarea.getEmpleado().getIdUsuario());
        tareaDTO.setJefe(tarea.getJefe() == null ? null : tarea.getJefe().getIdUsuario());
        return tareaDTO;
    }

    private Tarea mapToEntity(final TareaDTO tareaDTO, final Tarea tarea) {
        tarea.setEstado(tareaDTO.getEstado());
        tarea.setObservaciones(tareaDTO.getObservaciones());
        tarea.setFechaAsignacion(tareaDTO.getFechaAsignacion());
        final ProgramacionMenu programacion = tareaDTO.getProgramacion() == null ? null : programacionMenuRepository.findById(tareaDTO.getProgramacion())
                .orElseThrow(() -> new NotFoundException("programacion not found"));
        tarea.setProgramacion(programacion);
        final ElementoMenu elemento = tareaDTO.getElemento() == null ? null : elementoMenuRepository.findById(tareaDTO.getElemento())
                .orElseThrow(() -> new NotFoundException("elemento not found"));
        tarea.setElemento(elemento);
        final Usuario empleado = tareaDTO.getEmpleado() == null ? null : usuarioRepository.findById(tareaDTO.getEmpleado())
                .orElseThrow(() -> new NotFoundException("empleado not found"));
        tarea.setEmpleado(empleado);
        final Usuario jefe = tareaDTO.getJefe() == null ? null : usuarioRepository.findById(tareaDTO.getJefe())
                .orElseThrow(() -> new NotFoundException("jefe not found"));
        tarea.setJefe(jefe);
        return tarea;
    }

    @EventListener(BeforeDeleteProgramacionMenu.class)
    public void on(final BeforeDeleteProgramacionMenu event) {
        final ReferencedException referencedException = new ReferencedException();
        final Tarea programacionTarea = tareaRepository.findFirstByProgramacionIdProgramacion(event.getIdProgramacion());
        if (programacionTarea != null) {
            referencedException.setKey("programacionMenu.tarea.programacion.referenced");
            referencedException.addParam(programacionTarea.getIdTarea());
            throw referencedException;
        }
    }

    @EventListener(BeforeDeleteElementoMenu.class)
    public void on(final BeforeDeleteElementoMenu event) {
        final ReferencedException referencedException = new ReferencedException();
        final Tarea elementoTarea = tareaRepository.findFirstByElementoIdElemento(event.getIdElemento());
        if (elementoTarea != null) {
            referencedException.setKey("elementoMenu.tarea.elemento.referenced");
            referencedException.addParam(elementoTarea.getIdTarea());
            throw referencedException;
        }
    }

    @EventListener(BeforeDeleteUsuario.class)
    public void on(final BeforeDeleteUsuario event) {
        final ReferencedException referencedException = new ReferencedException();
        final Tarea empleadoTarea = tareaRepository.findFirstByEmpleadoIdUsuario(event.getIdUsuario());
        if (empleadoTarea != null) {
            referencedException.setKey("usuario.tarea.empleado.referenced");
            referencedException.addParam(empleadoTarea.getIdTarea());
            throw referencedException;
        }
        final Tarea jefeTarea = tareaRepository.findFirstByJefeIdUsuario(event.getIdUsuario());
        if (jefeTarea != null) {
            referencedException.setKey("usuario.tarea.jefe.referenced");
            referencedException.addParam(jefeTarea.getIdTarea());
            throw referencedException;
        }
    }

}
