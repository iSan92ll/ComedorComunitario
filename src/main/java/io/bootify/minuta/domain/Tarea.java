package io.bootify.minuta.domain;

import io.bootify.minuta.model.EstadoTarea;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.SequenceGenerator;
import java.time.OffsetDateTime;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;


@Entity
@EntityListeners(AuditingEntityListener.class)
public class Tarea {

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
    private Integer idTarea;

    @Column
    @Enumerated(EnumType.STRING)
    private EstadoTarea estado;

    @Column(columnDefinition = "text")
    private String observaciones;

    @Column
    private OffsetDateTime fechaAsignacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_programacion", nullable = false)
    private ProgramacionMenu programacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_elemento", nullable = false)
    private ElementoMenu elemento;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_empleado", nullable = false)
    private Usuario empleado;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_jefe")
    private Usuario jefe;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private OffsetDateTime dateCreated;

    @LastModifiedDate
    @Column(nullable = false)
    private OffsetDateTime lastUpdated;

    public Integer getIdTarea() {
        return idTarea;
    }

    public void setIdTarea(final Integer idTarea) {
        this.idTarea = idTarea;
    }

    public EstadoTarea getEstado() {
        return estado;
    }

    public void setEstado(final EstadoTarea estado) {
        this.estado = estado;
    }

    public String getObservaciones() {
        return observaciones;
    }

    public void setObservaciones(final String observaciones) {
        this.observaciones = observaciones;
    }

    public OffsetDateTime getFechaAsignacion() {
        return fechaAsignacion;
    }

    public void setFechaAsignacion(final OffsetDateTime fechaAsignacion) {
        this.fechaAsignacion = fechaAsignacion;
    }

    public ProgramacionMenu getProgramacion() {
        return programacion;
    }

    public void setProgramacion(final ProgramacionMenu programacion) {
        this.programacion = programacion;
    }

    public ElementoMenu getElemento() {
        return elemento;
    }

    public void setElemento(final ElementoMenu elemento) {
        this.elemento = elemento;
    }

    public Usuario getEmpleado() {
        return empleado;
    }

    public void setEmpleado(final Usuario empleado) {
        this.empleado = empleado;
    }

    public Usuario getJefe() {
        return jefe;
    }

    public void setJefe(final Usuario jefe) {
        this.jefe = jefe;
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

}
