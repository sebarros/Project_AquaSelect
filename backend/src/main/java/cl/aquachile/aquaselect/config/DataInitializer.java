package cl.aquachile.aquaselect.config;

import cl.aquachile.aquaselect.domain.AppUser;
import cl.aquachile.aquaselect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seed(
            UserRepository users,
            PasswordEncoder encoder,
            @Value("${SEED_ANALYST_PASSWORD:}") String analyst,
            @Value("${SEED_EVALUATOR_PASSWORD:}") String evaluator,
            @Value("${SEED_EVALUATOR_2_PASSWORD:}") String evaluator2,
            @Value("${SEED_EVALUATOR_3_PASSWORD:}") String evaluator3
    ) {
        return args -> {
            crearSiNoExiste(users, encoder, "Ana Torres", "ana.torres@gmail.cl", analyst, "ANALISTA", true);
            crearSiNoExiste(users, encoder, "Carlos Muñoz", "carlos.munoz@gmail.cl", evaluator, "EVALUADOR", true);
            crearSiNoExiste(users, encoder, "Patricia Vega", "patricia.vega@gmail.cl", evaluator2, "EVALUADOR", false);
            crearSiNoExiste(users, encoder, "Rodrigo Núñez", "rodrigo.nunez@gmail.cl", evaluator3, "EVALUADOR", false);
        };
    }

    private void crearSiNoExiste(
            UserRepository users,
            PasswordEncoder encoder,
            String nombre,
            String correo,
            String password,
            String rol,
            boolean requerido
    ) {
        if (password == null || password.isBlank()) {
            if (requerido && users.findByCorreoIgnoreCase(correo).isEmpty()) {
                System.err.println("AquaSelect: configura la variable de entorno correspondiente para crear " + correo);
            }
            return;
        }

        if (users.findByCorreoIgnoreCase(correo).isEmpty()) {
            users.save(new AppUser(nombre, correo, encoder.encode(password), rol));
        }
    }
}
