package io.bootify.minuta.rest;

import io.bootify.minuta.model.ProgramacionMenuDTO;
import io.bootify.minuta.service.ProgramacionMenuService;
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
@RequestMapping(value = "/api/programacionMenus", produces = MediaType.APPLICATION_JSON_VALUE)
public class ProgramacionMenuResource {

    private final ProgramacionMenuService programacionMenuService;

    public ProgramacionMenuResource(final ProgramacionMenuService programacionMenuService) {
        this.programacionMenuService = programacionMenuService;
    }

    @GetMapping
    public ResponseEntity<List<ProgramacionMenuDTO>> getAllProgramacionMenus() {
        return ResponseEntity.ok(programacionMenuService.findAll());
    }

    @GetMapping("/{idProgramacion}")
    public ResponseEntity<ProgramacionMenuDTO> getProgramacionMenu(
            @PathVariable(name = "idProgramacion") final Integer idProgramacion) {
        return ResponseEntity.ok(programacionMenuService.get(idProgramacion));
    }

    @PostMapping
    @ApiResponse(responseCode = "201")
    public ResponseEntity<Integer> createProgramacionMenu(
            @RequestBody @Valid final ProgramacionMenuDTO programacionMenuDTO) {
        final Integer createdIdProgramacion = programacionMenuService.create(programacionMenuDTO);
        return new ResponseEntity<>(createdIdProgramacion, HttpStatus.CREATED);
    }

    @PutMapping("/{idProgramacion}")
    public ResponseEntity<Integer> updateProgramacionMenu(
            @PathVariable(name = "idProgramacion") final Integer idProgramacion,
            @RequestBody @Valid final ProgramacionMenuDTO programacionMenuDTO) {
        programacionMenuService.update(idProgramacion, programacionMenuDTO);
        return ResponseEntity.ok(idProgramacion);
    }

    @DeleteMapping("/{idProgramacion}")
    @ApiResponse(responseCode = "204")
    public ResponseEntity<Void> deleteProgramacionMenu(
            @PathVariable(name = "idProgramacion") final Integer idProgramacion) {
        programacionMenuService.delete(idProgramacion);
        return ResponseEntity.noContent().build();
    }

}
