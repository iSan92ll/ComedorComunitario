package io.bootify.minuta.rest;

import io.bootify.minuta.model.MenuFijoDTO;
import io.bootify.minuta.service.MenuFijoService;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping(value = "/api/menuFijos", produces = MediaType.APPLICATION_JSON_VALUE)
public class MenuFijoResource {

    private final MenuFijoService menuFijoService;

    public MenuFijoResource(final MenuFijoService menuFijoService) {
        this.menuFijoService = menuFijoService;
    }

    @GetMapping
    public ResponseEntity<List<MenuFijoDTO>> getAllMenuFijos() {
        return ResponseEntity.ok(menuFijoService.findAll());
    }

    @GetMapping("/{idMenu}")
    public ResponseEntity<MenuFijoDTO> getMenuFijo(
            @PathVariable(name = "idMenu") final Integer idMenu) {
        return ResponseEntity.ok(menuFijoService.get(idMenu));
    }

    @PostMapping
    @ApiResponse(responseCode = "201")
    public ResponseEntity<Integer> createMenuFijo(
            @RequestBody @Valid final MenuFijoDTO menuFijoDTO) {
        final Integer createdIdMenu = menuFijoService.create(menuFijoDTO);
        return new ResponseEntity<>(createdIdMenu, HttpStatus.CREATED);
    }

    @PutMapping("/{idMenu}")
    public ResponseEntity<Integer> updateMenuFijo(
            @PathVariable(name = "idMenu") final Integer idMenu,
            @RequestBody @Valid final MenuFijoDTO menuFijoDTO) {
        menuFijoService.update(idMenu, menuFijoDTO);
        return ResponseEntity.ok(idMenu);
    }

    @DeleteMapping("/{idMenu}")
    @ApiResponse(responseCode = "204")
    public ResponseEntity<Void> deleteMenuFijo(
            @PathVariable(name = "idMenu") final Integer idMenu) {
        menuFijoService.delete(idMenu);
        return ResponseEntity.noContent().build();
    }

}
