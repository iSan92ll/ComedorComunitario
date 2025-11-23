package io.bootify.minuta.model;

public class LoginResponse {

    private Integer idUsuario;
    private String nombre;
    private String tipoiden;
    private Integer numeroIden;
    private Boolean estado;
    private String telefono;
    private RolUsuario rol;
    private String email;

    public LoginResponse(Integer idUsuario, String nombre, String tipoiden, Integer numeroIden, Boolean estado, String telefono, RolUsuario rol, String email) {
        this.idUsuario = idUsuario;
        this.nombre = nombre;
        this.tipoiden = tipoiden;
        this.numeroIden = numeroIden;
        this.estado = estado;
        this.telefono = telefono;
        this.rol = rol;
        this.email = email;
    }

    // Getters
    public Integer getIdUsuario() {
        return idUsuario;
    }

    public String getNombre() {
        return nombre;
    }

    public String getTipoiden() {
        return tipoiden;
    }

    public Integer getNumeroIden() {
        return numeroIden;
    }

    public Boolean getEstado() {
        return estado;
    }

    public String getTelefono() {
        return telefono;
    }

    public RolUsuario getRol() {
        return rol;
    }

    public String getEmail() {
        return email;
    }
}
