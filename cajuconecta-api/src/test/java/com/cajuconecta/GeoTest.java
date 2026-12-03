package com.cajuconecta;

import static org.junit.jupiter.api.Assertions.*;

import com.cajuconecta.util.Geo;
import org.junit.jupiter.api.Test;

class GeoTest {
    @Test
    void distanciaAracajuSaoCristovao() {
        Double d = Geo.distanceKm(-10.9472, -37.0731, -11.0147, -37.2061);
        assertNotNull(d);
        assertTrue(d > 10 && d < 20);
    }

    @Test
    void distanciaNulaSemCoordenadas() {
        assertNull(Geo.distanceKm(null, null, -10.9, -37.0));
    }
}
