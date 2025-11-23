package io.bootify.minuta.domain;

import io.bootify.minuta.model.RolUsuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.SequenceGenerator;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;


@Entity
@EntityListeners(AuditingEntityListener.class)
public class Usuario {

    @Id
    @Column(nullable = false, updatable = false)
    @SequenceGenerator(
            name = "primary_sequence",
            sequenceName = "primary_sequence",
            allocationSize = 1,
            initialValue = 10000
    )
    @GeneratedValue(
            strategy = GenerationType.SEQUENCE,
            generator = "primary_sequence"
    )
    private Integer idUsuario;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 100)
    private String tipoiden;

    @Column(nullable = false, unique = true)
    private Integer numeroiden;

    @Column(nullable = false)
    private String contra;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private RolUsuario rol;

    @Column(nullable = false)
    private Boolean activo;

    @Column(nullable = false, length = 20)
    private String telefono;

    @OneToMany(mappedBy = "empleado")
    private Set<Tarea> empleadoTareas = new HashSet<>();

    @OneToMany(mappedBy = "jefe")
    private Set<Tarea> jefeTareas = new HashSet<>();

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private OffsetDateTime dateCreated;

    @LastModifiedDate
    @Column(nullable = false)
    private OffsetDateTime lastUpdated;

    @Column(nullable = false)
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

    public Set<Tarea> getEmpleadoTareas() {
        return empleadoTareas;
    }

    public void setEmpleadoTareas(final Set<Tarea> empleadoTareas) {
        this.empleadoTareas = empleadoTareas;
    }

    public Set<Tarea> getJefeTareas() {
        return jefeTareas;
    }

    public void setJefeTareas(final Set<Tarea> jefeTareas) {
        this.jefeTareas = jefeTareas;
    }

    public OffsetDateTime getDateCreated() {
        return dateCreated;
    }

    public void setDateCreated(final OffsetDateTime dateCreated) {
        this.dateCreated = dateCreated;
    }

    public OffsetDateTime getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(final OffsetDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(final String email) {
        this.email = email;
    }

}