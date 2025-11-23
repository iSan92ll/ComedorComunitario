package io.bootify.minuta.rest;

import io.bootify.minuta.model.TareaDTO;
import io.bootify.minuta.service.TareaService;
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
@RequestMapping(value = "/api/tareas", produces = MediaType.APPLICATION_JSON_VALUE)
public class TareaResource {

    private final TareaService tareaService;

    public TareaResource(final TareaService tareaService) {
        this.tareaService = tareaService;
    }

    @GetMapping
    public ResponseEntity<List<TareaDTO>> getAllTareas() {
        return ResponseEntity.ok(tareaService.findAll());
    }

    @GetMapping("/{idTarea}")
    public ResponseEntity<TareaDTO> getTarea(
            @PathVariable(name = "idTarea") final Integer idTarea) {
        return ResponseEntity.ok(tareaService.get(idTarea));
    }

    @PostMapping
    @ApiResponse(responseCode = "201")
    public ResponseEntity<Integer> createTarea(@RequestBody @Valid final TareaDTO tareaDTO) {
        final Integer createdIdTarea = tareaService.create(tareaDTO);
        return new ResponseEntity<>(createdIdTarea, HttpStatus.CREATED);
    }

    @PutMapping("/{idTarea}")
    public ResponseEntity<Integer> updateTarea(
            @PathVariable(name = "idTarea") final Integer idTarea,
            @RequestBody @Valid final TareaDTO tareaDTO) {
        tareaService.update(idTarea, tareaDTO);
        return ResponseEntity.ok(idTarea);
    }

    @DeleteMapping("/{idTarea}")
    @ApiResponse(responseCode = "204")
    public ResponseEntity<Void> deleteTarea(@PathVariable(name = "idTarea") final Integer idTarea) {
        tareaService.delete(idTarea);
        return ResponseEntity.noContent().build();
    }

}
