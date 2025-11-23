package io.bootify.minuta.events;


public class BeforeDeleteProgramacionMenu {

    private Integer idProgramacion;

    public BeforeDeleteProgramacionMenu(Integer idProgramacion) {
        this.idProgramacion = idProgramacion;
    }

    public Integer getIdProgramacion() {
        return idProgramacion;
    }

}
