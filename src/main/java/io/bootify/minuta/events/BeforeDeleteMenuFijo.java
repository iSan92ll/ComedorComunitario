package io.bootify.minuta.events;


public class BeforeDeleteMenuFijo {

    private Integer idMenu;

    public BeforeDeleteMenuFijo(Integer idMenu) {
        this.idMenu = idMenu;
    }

    public Integer getIdMenu() {
        return idMenu;
    }

}
