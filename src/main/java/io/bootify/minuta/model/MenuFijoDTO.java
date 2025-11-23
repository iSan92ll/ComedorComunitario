package io.bootify.minuta.model;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


public class MenuFijoDTO {

    private Integer idMenu;

    @NotNull
    @Size(max = 100)
    private String nombre;

    private String descripcion;

    public Integer getIdMenu() {
        return idMenu;
    }

    public void setIdMenu(final Integer idMenu) {
        this.idMenu = idMenu;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(final String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(final String descripcion) {
        this.descripcion = descripcion;
    }

}
