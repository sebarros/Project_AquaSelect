package cl.aquachile.aquaselect.config;

import cl.aquachile.aquaselect.domain.AppUser;
import cl.aquachile.aquaselect.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class DataInitializerTest {
    @Test
    void createsConfiguredSeedUsersWhenTheyDoNotExist() throws Exception {
        UserRepository users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(users.findByCorreoIgnoreCase(any())).thenReturn(Optional.empty());
        when(encoder.encode(any())).thenAnswer(invocation -> "encoded-" + invocation.getArgument(0));

        CommandLineRunner runner = new DataInitializer().seed(users, encoder,
                "ana-pass", "carlos-pass", "patricia-pass", "rodrigo-pass");
        runner.run();

        verify(users, times(4)).save(any(AppUser.class));
        verify(encoder, times(4)).encode(any());
    }

    @Test
    void doesNotOverwriteExistingUsersOrCreateUsersWithoutPasswords() throws Exception {
        UserRepository users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(users.findByCorreoIgnoreCase(any())).thenReturn(Optional.of(
                new AppUser("Ana Torres", "ana.torres@gmail.cl", "existing", "ANALISTA")));

        CommandLineRunner runner = new DataInitializer().seed(users, encoder, "", "", "", "");
        runner.run();

        verify(users, never()).save(any());
        verifyNoInteractions(encoder);
    }

    @Test
    void warnsWhenRequiredPasswordIsMissingAndUserDoesNotExist() throws Exception {
        UserRepository users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(users.findByCorreoIgnoreCase("ana.torres@gmail.cl")).thenReturn(Optional.empty());
        CommandLineRunner runner = new DataInitializer().seed(users, encoder, "", "", "", "");
        assertDoesNotThrow(() -> runner.run());
        verify(users).findByCorreoIgnoreCase("ana.torres@gmail.cl");
        verifyNoInteractions(encoder);
        verify(users, never()).save(any(AppUser.class));
    }

    @Test
    void createsOnlyMissingOptionalUsersWhenSomePasswordsAreConfigured() throws Exception {
        UserRepository users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(users.findByCorreoIgnoreCase(anyString())).thenAnswer(invocation ->
                invocation.getArgument(0).toString().contains("ana")
                        ? Optional.of(new AppUser("Ana", "ana.torres@gmail.cl", "hash", "ANALISTA"))
                        : Optional.empty());
        when(encoder.encode(anyString())).thenReturn("encoded");
        CommandLineRunner runner = new DataInitializer().seed(users, encoder, "ana-pass", "carlos-pass", "", "");
        runner.run();
        verify(users, times(1)).save(any(AppUser.class));
        verify(encoder).encode("carlos-pass");
    }
}
