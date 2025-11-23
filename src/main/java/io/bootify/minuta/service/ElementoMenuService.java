package io.bootify.minuta.service;

import io.bootify.minuta.domain.ElementoMenu;
import io.bootify.minuta.domain.MenuFijo;
import io.bootify.minuta.events.BeforeDeleteElementoMenu;
import io.bootify.minuta.events.BeforeDeleteMenuFijo;
import io.bootify.minuta.model.ElementoMenuDTO;
import io.bootify.minuta.repos.ElementoMenuRepository;
import io.bootify.minuta.repos.MenuFijoRepository;
import io.bootify.minuta.util.NotFoundException;
import io.bootify.minuta.util.ReferencedException;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;


@Service
public class ElementoMenuService {

    private final ElementoMenuRepository elementoMenuRepository;
    private final MenuFijoRepository menuFijoRepository;
    private final ApplicationEventPublisher publisher;

    public ElementoMenuService(final ElementoMenuRepository elementoMenuRepository,
            final MenuFijoRepository menuFijoRepository,
            final ApplicationEventPublisher publisher) {
        this.elementoMenuRepository = elementoMenuRepository;
        this.menuFijoRepository = menuFijoRepository;
        this.publisher = publisher;
    }

    public List<ElementoMenuDTO> findAll() {
        final List<ElementoMenu> elementoMenus = elementoMenuRepository.findAll(Sort.by("idElemento"));
        return elementoMenus.stream()
                .map(elementoMenu -> mapToDTO(elementoMenu, new ElementoMenuDTO()))
                .toList();
    }

    public ElementoMenuDTO get(final Integer idElemento) {
        return elementoMenuRepository.findById(idElemento)
                .map(elementoMenu -> mapToDTO(elementoMenu, new ElementoMenuDTO()))
                .orElseThrow(NotFoundException::new);
    }

    public Integer create(final ElementoMenuDTO elementoMenuDTO) {
        final ElementoMenu elementoMenu = new ElementoMenu();
        mapToEntity(elementoMenuDTO, elementoMenu);
        return elementoMenuRepository.save(elementoMenu).getIdElemento();
    }

    public void update(final Integer idElemento, final ElementoMenuDTO elementoMenuDTO) {
        final ElementoMenu elementoMenu = elementoMenuRepository.findById(idElemento)
                .orElseThrow(NotFoundException::new);
        mapToEntity(elementoMenuDTO, elementoMenu);
        elementoMenuRepository.save(elementoMenu);
    }

    public void delete(final Integer idElemento) {
        final ElementoMenu elementoMenu = elementoMenuRepository.findById(idElemento)
                .orElseThrow(NotFoundException::new);
        publisher.publishEvent(new BeforeDeleteElementoMenu(idElemento));
        elementoMenuRepository.delete(elementoMenu);
    }

    private ElementoMenuDTO mapToDTO(final ElementoMenu elementoMenu,
            final ElementoMenuDTO elementoMenuDTO) {
        elementoMenuDTO.setIdElemento(elementoMenu.getIdElemento());
        elementoMenuDTO.setNombre(elementoMenu.getNombre());
        elementoMenuDTO.setTipo(elementoMenu.getTipo());
        elementoMenuDTO.setDescripcion(elementoMenu.getDescripcion());
        elementoMenuDTO.setMenu(elementoMenu.getMenu() == null ? null : elementoMenu.getMenu().getIdMenu());
        return elementoMenuDTO;
    }

    private ElementoMenu mapToEntity(final ElementoMenuDTO elementoMenuDTO,
            final ElementoMenu elementoMenu) {
        elementoMenu.setNombre(elementoMenuDTO.getNombre());
        elementoMenu.setTipo(elementoMenuDTO.getTipo());
        elementoMenu.setDescripcion(elementoMenuDTO.getDescripcion());
        final MenuFijo menu = elementoMenuDTO.getMenu() == null ? null : menuFijoRepository.findById(elementoMenuDTO.getMenu())
                .orElseThrow(() -> new NotFoundException("menu not found"));
        elementoMenu.setMenu(menu);
        return elementoMenu;
    }

    @EventListener(BeforeDeleteMenuFijo.class)
    public void on(final BeforeDeleteMenuFijo event) {
        final ReferencedException referencedException = new ReferencedException();
        final ElementoMenu menuElementoMenu = elementoMenuRepository.findFirstByMenuIdMenu(event.getIdMenu());
        if (menuElementoMenu != null) {
            referencedException.setKey("menuFijo.elementoMenu.menu.referenced");
            referencedException.addParam(menuElementoMenu.getIdElemento());
            throw referencedException;
        }
    }

}
