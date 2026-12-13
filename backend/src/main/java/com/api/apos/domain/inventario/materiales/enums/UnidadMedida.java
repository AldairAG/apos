package com.api.apos.domain.inventario.materiales.enums;

public enum UnidadMedida {
    //MASA
    GR("GR", 1.0, TipoUnidad.MASA),
    KG("KG", 1000.0, TipoUnidad.MASA),
    MG("MG", 0.001, TipoUnidad.MASA),
    OZ("OZ", 28.3495, TipoUnidad.MASA),
    //VOLUMEN
    ML("ML", 1.0, TipoUnidad.VOLUMEN),
    L("L", 1000.0, TipoUnidad.VOLUMEN),
    CUP("CUP", 236.588, TipoUnidad.VOLUMEN),
    FL_OZ("FL_OZ", 29.5735, TipoUnidad.VOLUMEN),
    GAL("GAL", 3785.41, TipoUnidad.VOLUMEN),
    TBSP("TBSP", 14.7868, TipoUnidad.VOLUMEN),
    TSP("TSP", 4.92892, TipoUnidad.VOLUMEN),
    //ABSTRACTO
    MANOJO("MANOJO", 1.0, TipoUnidad.ABSTRACTO),
    PIEZA("PIEZA", 1.0, TipoUnidad.ABSTRACTO),
    PIZCA("PIZCA", 1.0, TipoUnidad.ABSTRACTO),
    PORCION("PORCION", 1.0, TipoUnidad.ABSTRACTO),
    REBANA("REBANADA", 1.0, TipoUnidad.ABSTRACTO);

    


    private final String unidad;
    private final double valor;
    private final TipoUnidad tipoUnidad;

    UnidadMedida(String unidad, double valor,TipoUnidad tipoUnidad) {
        this.unidad = unidad;
        this.valor = valor;
        this.tipoUnidad = tipoUnidad;
    }


    public String getUnidad() {
        return unidad;
    }

    public double getValor() {
        return valor;
    }

    public TipoUnidad getTipoUnidad() {
        return tipoUnidad;
    }
}
