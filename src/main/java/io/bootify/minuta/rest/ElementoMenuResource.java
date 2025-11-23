package io.bootify.minuta.rest;

import io.bootify.minuta.model.ElementoMenuDTO;
import io.bootify.minuta.service.ElementoMenuService;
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
@RequestMapping(value = "/api/elementoMenus", produces = MediaType.APPLICATION_JSON_VALUE)
public class ElementoMenuResource {

    private final ElementoMenuService elementoMenuService;

    public ElementoMenuResource(final ElementoMenuService elementoMenuService) {
        this.elementoMenuService = elementoMenuService;
    }

    @GetMapping
    public ResponseEntity<List<ElementoMenuDTO>> getAllElementoMenus() {
        return ResponseEntity.ok(elementoMenuService.findAll());
    }

    @GetMapping("/{idElemento}")
    public ResponseEntity<ElementoMenuDTO> getElementoMenu(
            @PathVariable(name = "idElemento") final Integer idElemento) {
        return ResponseEntity.ok(elementoMenuService.get(idElemento));
    }

    @PostMapping
    @ApiResponse(responseCode = "201")
    public ResponseEntity<Integer> createElementoMenu(
            @RequestBody @Valid final ElementoMenuDTO elementoMenuDTO) {
        final Integer createdIdElemento = elementoMenuService.create(elementoMenuDTO);
        return new ResponseEntity<>(createdIdElemento, HttpStatus.CREATED);
    }

    @PutMapping("/{idElemento}")
    public ResponseEntity<Integer> updateElementoMenu(
            @PathVariable(name = "idElemento") final Integer idElemento,
            @RequestBody @Valid final ElementoMenuDTO elementoMenuDTO) {
        elementoMenuService.update(idElemento, elementoMenuDTO);
        return ResponseEntity.ok(idElemento);
    }

    @DeleteMapping("/{idElemento}")
    @ApiResponse(responseCode = "204")
    public ResponseEntity<Void> deleteElementoMenu(
            @PathVariable(name = "idElemento") final Integer idElemento) {
        elementoMenuService.delete(idElemento);
        return ResponseEntity.noContent().build();
    }

}
