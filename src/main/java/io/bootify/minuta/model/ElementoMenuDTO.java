package io.bootify.minuta.model;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


public class ElementoMenuDTO {

    private Integer idElemento;

    @NotNull
    @Size(max = 100)
    private String nombre;

    @NotNull
    private TipoElemento tipo;

    private String descripcion;

    @NotNull
    private Integer menu;

    public Integer getIdElemento() {
        return idElemento;
    }

    public void setIdElemento(final Integer idElemento) {
        this.idElemento = idElemento;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(final String nombre) {
        this.nombre = nombre;
    }

    public TipoElemento getTipo() {
        return tipo;
    }

    public void setTipo(final TipoElemento tipo) {
        this.tipo = tipo;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(final String descripcion) {
        this.descripcion = descripcion;
    }

    public Integer getMenu() {
        return menu;
    }

    public void setMenu(final Integer menu) {
        this.menu = menu;
    }

}
