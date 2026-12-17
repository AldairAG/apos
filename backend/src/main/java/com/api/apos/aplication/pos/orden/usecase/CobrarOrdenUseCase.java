package com.api.apos.aplication.pos.orden.usecase;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.api.apos.aplication.pos.orden.OrdenMapper;
import com.api.apos.aplication.pos.orden.dto.CobrarOrdenRequest;
import com.api.apos.aplication.pos.orden.dto.OrdenDTO;
import com.api.apos.domain.financiero.caja.Caja;
import com.api.apos.domain.financiero.caja.CajaRepository;
import com.api.apos.domain.financiero.caja.errors.CajaErrors;
import com.api.apos.domain.financiero.corte_caja.CorteCaja;
import com.api.apos.domain.financiero.cuenta.Cuenta;
import com.api.apos.domain.financiero.cuenta.CuentaRepository;
import com.api.apos.domain.financiero.cuenta.errors.CuentaErrors;
import com.api.apos.domain.financiero.ingreso.Ingreso;
import com.api.apos.domain.financiero.ingreso.IngresoRepository;
import com.api.apos.domain.financiero.movimiento.Movimiento;
import com.api.apos.domain.financiero.movimiento.enums.TipoIngreso;
import com.api.apos.domain.identidad.auth.AuthService;
import com.api.apos.domain.identidad.usuario.Usuario;
import com.api.apos.domain.pos.mesa.Mesa;
import com.api.apos.domain.pos.mesa.MesaRepository;
import com.api.apos.domain.pos.mesa.enums.EstadoMesa;
import com.api.apos.domain.pos.orden.Orden;
import com.api.apos.domain.pos.orden.OrdenRepository;
import com.api.apos.domain.pos.orden.enums.EstadoOrden;
import com.api.apos.domain.pos.orden.errors.OrdenErrors;
import com.api.apos.domain.pos.venta.Venta;
import com.api.apos.domain.pos.venta.VentaRepository;
import com.api.apos.domain.pos.venta.enums.EstadoPago;
import com.api.apos.domain.pos.venta.errors.VentaErrors;
import com.api.apos.middleware.AppException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CobrarOrdenUseCase {

    private final OrdenRepository ordenRepository;
    private final VentaRepository ventaRepository;
    private final MesaRepository mesaRepository;
    private final CajaRepository cajaRepository;
    private final CuentaRepository cuentaRepository;
    private final IngresoRepository ingresoRepository;
    private final AuthService authService;

    @Transactional
    public OrdenDTO execute(Long ordenId, CobrarOrdenRequest request) {
        Orden orden = ordenRepository.findById(ordenId)
                .orElseThrow(() -> new AppException(OrdenErrors.ORDEN_NOT_FOUND));

        if (orden.getEstado() == EstadoOrden.COBRADA) {
            throw new AppException(OrdenErrors.ORDEN_YA_COBRADA);
        }
        if (orden.getEstado() == EstadoOrden.CANCELADA) {
            throw new AppException(OrdenErrors.ORDEN_YA_CANCELADA);
        }
        if (ventaRepository.existsByOrdenId(orden.getId())) {
            throw new AppException(VentaErrors.VENTA_YA_EXISTE);
        }

        if (request.getCajaId() == null) {
            throw new AppException(VentaErrors.CAJA_REQUERIDA);
        }

        Caja caja = cajaRepository.findById(request.getCajaId())
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_NOT_FOUND));
        CorteCaja corteActual = caja.getCorteActual()
                .orElseThrow(() -> new AppException(CajaErrors.CAJA_CERRADA));

        BigDecimal subtotal = orden.getSubtotal() != null ? orden.getSubtotal() : BigDecimal.ZERO;
        BigDecimal descuento = request.getDescuento() != null
                ? request.getDescuento()
                : (orden.getDescuento() != null ? orden.getDescuento() : BigDecimal.ZERO);
        if (descuento.compareTo(BigDecimal.ZERO) < 0 || descuento.compareTo(subtotal) > 0) {
            throw new AppException(OrdenErrors.DESCUENTO_INVALIDO);
        }

        BigDecimal impuestos = request.getImpuestos() != null ? request.getImpuestos() : BigDecimal.ZERO;
        BigDecimal total = subtotal.subtract(descuento).add(impuestos).setScale(2, RoundingMode.HALF_UP);

        Usuario usuario = authService.getCurrentUser();

        Venta venta = Venta.builder()
                .orden(orden)
                .sucursal(orden.getSucursal())
                .corteCaja(corteActual)
                .usuario(usuario)
                .subtotal(subtotal.setScale(2, RoundingMode.HALF_UP))
                .descuento(descuento.setScale(2, RoundingMode.HALF_UP))
                .impuestos(impuestos.setScale(2, RoundingMode.HALF_UP))
                .total(total)
                .estadoPago(EstadoPago.PAGADO)
                .fechaVenta(LocalDateTime.now())
                .build();
        venta = ventaRepository.save(venta);

        if (total.compareTo(BigDecimal.ZERO) > 0) {
            Movimiento movimiento = Movimiento.builder()
                    .monto(total)
                    .build();

            Ingreso ingreso = Ingreso.builder()
                    .tipoIngreso(TipoIngreso.VENTA)
                    .ventaId(venta.getId())
                    .movimiento(movimiento)
                    .build();

            caja.addMovimiento(ingreso);
            cajaRepository.save(caja);

            if (request.getCuentaId() != null) {
                Cuenta cuenta = cuentaRepository.findById(request.getCuentaId())
                        .orElseThrow(() -> new AppException(CuentaErrors.CUENTA_NOT_FOUND));
                cuenta.acreditar(total);
                ingreso.setCuenta(cuenta);
                cuentaRepository.save(cuenta);
            }

            ingresoRepository.save(ingreso);
        }

        orden.setDescuento(descuento.setScale(2, RoundingMode.HALF_UP));
        orden.setTotal(total);
        orden.setEstado(EstadoOrden.COBRADA);
        orden.setVenta(venta);
        orden = ordenRepository.save(orden);

        Mesa mesa = orden.getMesa();
        if (mesa != null) {
            mesa.setEstado(EstadoMesa.LIBRE);
            mesaRepository.save(mesa);
        }

        return OrdenMapper.toDto(orden);
    }
}
