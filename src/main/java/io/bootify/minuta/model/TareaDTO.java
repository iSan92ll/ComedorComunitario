package io.bootify.minuta.model;

import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;


public class TareaDTO {

    private Integer idTarea;

    private EstadoTarea estado;

    private String observaciones;

    private OffsetDateTime fechaAsignacion;

    @NotNull
    private Integer programacion;

    @NotNull
    private Integer elemento;

    @NotNull
    private Integer empleado;

    private Integer jefe;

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

    public Integer getProgramacion() {
        return programacion;
    }

    public void setProgramacion(final Integer programacion) {
        this.programacion = programacion;
    }

    public Integer getElemento() {
        return elemento;
    }

    public void setElemento(final Integer elemento) {
        this.elemento = elemento;
    }

    public Integer getEmpleado() {
        return empleado;
    }

    public void setEmpleado(final Integer empleado) {
        this.empleado = empleado;
    }

    public Integer getJefe() {
        return jefe;
    }

    public void setJefe(final Integer jefe) {
        this.jefe = jefe;
    }

}
