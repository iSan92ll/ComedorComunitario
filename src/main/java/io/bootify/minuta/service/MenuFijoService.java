package io.bootify.minuta.service;

import io.bootify.minuta.domain.MenuFijo;
import io.bootify.minuta.events.BeforeDeleteMenuFijo;
import io.bootify.minuta.model.MenuFijoDTO;
import io.bootify.minuta.repos.MenuFijoRepository;
import io.bootify.minuta.util.NotFoundException;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;


@Service
public class MenuFijoService {

    private final MenuFijoRepository menuFijoRepository;
    private final ApplicationEventPublisher publisher;

    public MenuFijoService(final MenuFijoRepository menuFijoRepository,
            final ApplicationEventPublisher publisher) {
        this.menuFijoRepository = menuFijoRepository;
        this.publisher = publisher;
    }

    public List<MenuFijoDTO> findAll() {
        final List<MenuFijo> menuFijoes = menuFijoRepository.findAll(Sort.by("idMenu"));
        return menuFijoes.stream()
                .map(menuFijo -> mapToDTO(menuFijo, new MenuFijoDTO()))
                .toList();
    }

    public MenuFijoDTO get(final Integer idMenu) {
        return menuFijoRepository.findById(idMenu)
                .map(menuFijo -> mapToDTO(menuFijo, new MenuFijoDTO()))
                .orElseThrow(NotFoundException::new);
    }

    public Integer create(final MenuFijoDTO menuFijoDTO) {
        final MenuFijo menuFijo = new MenuFijo();
        mapToEntity(menuFijoDTO, menuFijo);
        return menuFijoRepository.save(menuFijo).getIdMenu();
    }

    public void update(final Integer idMenu, final MenuFijoDTO menuFijoDTO) {
        final MenuFijo menuFijo = menuFijoRepository.findById(idMenu)
                .orElseThrow(NotFoundException::new);
        mapToEntity(menuFijoDTO, menuFijo);
        menuFijoRepository.save(menuFijo);
    }

    public void delete(final Integer idMenu) {
        final MenuFijo menuFijo = menuFijoRepository.findById(idMenu)
                .orElseThrow(NotFoundException::new);
        publisher.publishEvent(new BeforeDeleteMenuFijo(idMenu));
        menuFijoRepository.delete(menuFijo);
    }

    private MenuFijoDTO mapToDTO(final MenuFijo menuFijo, final MenuFijoDTO menuFijoDTO) {
        menuFijoDTO.setIdMenu(menuFijo.getIdMenu());
        menuFijoDTO.setNombre(menuFijo.getNombre());
        menuFijoDTO.setDescripcion(menuFijo.getDescripcion());
        return menuFijoDTO;
    }

    private MenuFijo mapToEntity(final MenuFijoDTO menuFijoDTO, final MenuFijo menuFijo) {
        menuFijo.setNombre(menuFijoDTO.getNombre());
        menuFijo.setDescripcion(menuFijoDTO.getDescripcion());
        return menuFijo;
    }

}
