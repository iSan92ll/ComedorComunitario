package io.bootify.minuta.service;

import io.bootify.minuta.domain.MenuFijo;
import io.bootify.minuta.domain.ProgramacionMenu;
import io.bootify.minuta.events.BeforeDeleteMenuFijo;
import io.bootify.minuta.events.BeforeDeleteProgramacionMenu;
import io.bootify.minuta.model.ProgramacionMenuDTO;
import io.bootify.minuta.repos.MenuFijoRepository;
import io.bootify.minuta.repos.ProgramacionMenuRepository;
import io.bootify.minuta.util.NotFoundException;
import io.bootify.minuta.util.ReferencedException;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;


@Service
public class ProgramacionMenuService {

    private final ProgramacionMenuRepository programacionMenuRepository;
    private final MenuFijoRepository menuFijoRepository;
    private final ApplicationEventPublisher publisher;

    public ProgramacionMenuService(final ProgramacionMenuRepository programacionMenuRepository,
            final MenuFijoRepository menuFijoRepository,
            final ApplicationEventPublisher publisher) {
        this.programacionMenuRepository = programacionMenuRepository;
        this.menuFijoRepository = menuFijoRepository;
        this.publisher = publisher;
    }

    public List<ProgramacionMenuDTO> findAll() {
        final List<ProgramacionMenu> programacionMenus = programacionMenuRepository.findAll(Sort.by("idProgramacion"));
        return programacionMenus.stream()
                .map(programacionMenu -> mapToDTO(programacionMenu, new ProgramacionMenuDTO()))
                .toList();
    }

    public ProgramacionMenuDTO get(final Integer idProgramacion) {
        return programacionMenuRepository.findById(idProgramacion)
                .map(programacionMenu -> mapToDTO(programacionMenu, new ProgramacionMenuDTO()))
                .orElseThrow(NotFoundException::new);
    }

    public Integer create(final ProgramacionMenuDTO programacionMenuDTO) {
        final ProgramacionMenu programacionMenu = new ProgramacionMenu();
        mapToEntity(programacionMenuDTO, programacionMenu);
        return programacionMenuRepository.save(programacionMenu).getIdProgramacion();
    }

    public void update(final Integer idProgramacion,
            final ProgramacionMenuDTO programacionMenuDTO) {
        final ProgramacionMenu programacionMenu = programacionMenuRepository.findById(idProgramacion)
                .orElseThrow(NotFoundException::new);
        mapToEntity(programacionMenuDTO, programacionMenu);
        programacionMenuRepository.save(programacionMenu);
    }

    public void delete(final Integer idProgramacion) {
        final ProgramacionMenu programacionMenu = programacionMenuRepository.findById(idProgramacion)
                .orElseThrow(NotFoundException::new);
        publisher.publishEvent(new BeforeDeleteProgramacionMenu(idProgramacion));
        programacionMenuRepository.delete(programacionMenu);
    }

    private ProgramacionMenuDTO mapToDTO(final ProgramacionMenu programacionMenu,
            final ProgramacionMenuDTO programacionMenuDTO) {
        programacionMenuDTO.setIdProgramacion(programacionMenu.getIdProgramacion());
        programacionMenuDTO.setFecha(programacionMenu.getFecha());
        programacionMenuDTO.setMenu(programacionMenu.getMenu() == null ? null : programacionMenu.getMenu().getIdMenu());
        return programacionMenuDTO;
    }

    private ProgramacionMenu mapToEntity(final ProgramacionMenuDTO programacionMenuDTO,
            final ProgramacionMenu programacionMenu) {
        programacionMenu.setFecha(programacionMenuDTO.getFecha());
        final MenuFijo menu = programacionMenuDTO.getMenu() == null ? null : menuFijoRepository.findById(programacionMenuDTO.getMenu())
                .orElseThrow(() -> new NotFoundException("menu not found"));
        programacionMenu.setMenu(menu);
        return programacionMenu;
    }

    @EventListener(BeforeDeleteMenuFijo.class)
    public void on(final BeforeDeleteMenuFijo event) {
        final ReferencedException referencedException = new ReferencedException();
        final ProgramacionMenu menuProgramacionMenu = programacionMenuRepository.findFirstByMenuIdMenu(event.getIdMenu());
        if (menuProgramacionMenu != null) {
            referencedException.setKey("menuFijo.programacionMenu.menu.referenced");
            referencedException.addParam(menuProgramacionMenu.getIdProgramacion());
            throw referencedException;
        }
    }

}
