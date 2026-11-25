package cl.aquachile.aquaselect.domain;

import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class VacancyTest {
    @Test
    void defaultValuesAreInitialized() {
        Vacancy vacancy = new Vacancy();
        assertNotNull(vacancy.getFechaPublicacion());
        assertEquals(0, vacancy.getPostulaciones());
        assertEquals(1, vacancy.getCupos());
        assertNotNull(vacancy.getResponsabilidades());
        assertNotNull(vacancy.getRequisitos());
        assertNotNull(vacancy.getBeneficios());
    }

    @Test
    void settersAndGettersPreserveVacancyData() {
        Vacancy vacancy = new Vacancy();
        vacancy.setTitulo("Analista QA");
        vacancy.setArea("Tecnología");
        vacancy.setUbicacion("Puerto Montt");
        vacancy.setModalidad("Híbrida");
        vacancy.setJornada("Completa");
        vacancy.setTipoContrato("Indefinido");
        vacancy.setSalario("A convenir");
        vacancy.setDescripcion("Descripción");
        vacancy.setEstado("Publicada");
        vacancy.setResponsabilidades(List.of("Probar software"));
        vacancy.setRequisitos(List.of("Java"));
        vacancy.setBeneficios(List.of("Capacitación"));
        vacancy.setPostulaciones(4);
        vacancy.setCupos(2);

        assertEquals("Analista QA", vacancy.getTitulo());
        assertEquals("Tecnología", vacancy.getArea());
        assertEquals("Puerto Montt", vacancy.getUbicacion());
        assertEquals("Híbrida", vacancy.getModalidad());
        assertEquals("Completa", vacancy.getJornada());
        assertEquals("Indefinido", vacancy.getTipoContrato());
        assertEquals("A convenir", vacancy.getSalario());
        assertEquals("Descripción", vacancy.getDescripcion());
        assertEquals("Publicada", vacancy.getEstado());
        assertEquals(List.of("Probar software"), vacancy.getResponsabilidades());
        assertEquals(List.of("Java"), vacancy.getRequisitos());
        assertEquals(List.of("Capacitación"), vacancy.getBeneficios());
        assertEquals(4, vacancy.getPostulaciones());
        assertEquals(2, vacancy.getCupos());
    }

    @Test
    void nullListsAreConvertedToEmptyListsAndNullCuposDefaultsToOne() {
        Vacancy vacancy = new Vacancy();
        vacancy.setResponsabilidades(null);
        vacancy.setRequisitos(null);
        vacancy.setBeneficios(null);
        vacancy.setCupos(null);
        assertTrue(vacancy.getResponsabilidades().isEmpty());
        assertTrue(vacancy.getRequisitos().isEmpty());
        assertTrue(vacancy.getBeneficios().isEmpty());
        assertEquals(1, vacancy.getCupos());
    }
}
