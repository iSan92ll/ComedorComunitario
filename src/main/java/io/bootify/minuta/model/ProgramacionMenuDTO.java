package io.bootify.minuta.model;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;


public class ProgramacionMenuDTO {

    private Integer idProgramacion;

    @NotNull
    private LocalDate fecha;

    @NotNull
    private Integer menu;

    public Integer getIdProgramacion() {
        return idProgramacion;
    }

    public void setIdProgramacion(final Integer idProgramacion) {
        this.idProgramacion = idProgramacion;
    }

    public LocalDate getFecha() {
        return fecha;
    }

    public void setFecha(final LocalDate fecha) {
        this.fecha = fecha;
    }

    public Integer getMenu() {
        return menu;
    }

    public void setMenu(final Integer menu) {
        this.menu = menu;
    }

}
