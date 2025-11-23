package io.bootify.minuta.events;


public class BeforeDeleteUsuario {

    private Integer idUsuario;

    public BeforeDeleteUsuario(Integer idUsuario) {
        this.idUsuario = idUsuario;
    }

    public Integer getIdUsuario() {
        return idUsuario;
    }

}
