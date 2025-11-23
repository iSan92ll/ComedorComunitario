package io.bootify.minuta.events;


public class BeforeDeleteElementoMenu {

    private Integer idElemento;

    public BeforeDeleteElementoMenu(Integer idElemento) {
        this.idElemento = idElemento;
    }

    public Integer getIdElemento() {
        return idElemento;
    }

}
