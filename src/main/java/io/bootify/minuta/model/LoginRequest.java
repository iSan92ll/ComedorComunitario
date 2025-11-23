package io.bootify.minuta.model;

public class LoginRequest {

    private Integer numeroIden;
    private String password;

    // Getters y setters
    public Integer getNumeroIden() {
        return numeroIden;
    }

    public void setNumeroIden(Integer numeroIden) {
        this.numeroIden = numeroIden;
    }
    public String getPassword() {
        return password;
    }
    public void setPassword(String password) {
        this.password = password;
    }
}
