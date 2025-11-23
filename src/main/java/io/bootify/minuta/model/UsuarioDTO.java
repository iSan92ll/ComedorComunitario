package io.bootify.minuta.model;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


public class UsuarioDTO {

    private Integer idUsuario;

    @NotNull
    @Size(max = 100)
    private String nombre;

    @NotNull
    @Size(max = 100)
    private String tipoiden;

    @NotNull
    @UsuarioNumeroidenUnique
    private Integer numeroiden;

    @NotNull
    @Size(max = 255)
    private String contra;

    @NotNull
    private RolUsuario rol;

    @NotNull
    private Boolean activo;

    @NotNull
    @Size(max = 20)
    private String telefono;

    @Size(max = 255)
    private String email;

    public Integer getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(final Integer idUsuario) {
        this.idUsuario = idUsuario;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(final String nombre) {
        this.nombre = nombre;
    }

    public String getTipoiden() {
        return tipoiden;
    }

    public void setTipoiden(final String tipoiden) {
        this.tipoiden = tipoiden;
    }

    public Integer getNumeroiden() {
        return numeroiden;
    }

    public void setNumeroiden(final Integer numeroiden) {
        this.numeroiden = numeroiden;
    }

    public String getContra() {
        return contra;
    }

    public void setContra(final String contra) {
        this.contra = contra;
    }

    public RolUsuario getRol() {
        return rol;
    }

    public void setRol(final RolUsuario rol) {
        this.rol = rol;
    }

    public Boolean getActivo() {
        return activo;
    }

    public void setActivo(final Boolean activo) {
        this.activo = activo;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(final String telefono) {
        this.telefono = telefono;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(final String email) {
        this.email = email;
    }

}