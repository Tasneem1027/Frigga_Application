package com.civictrack.config;

import com.civictrack.model.Role;
import com.civictrack.model.User;
import com.civictrack.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedAccountConfig {

    @Bean
    CommandLineRunner seedPrivilegedAccounts(UserRepository repository,
                                             PasswordEncoder passwordEncoder,
                                             Environment environment) {
        return args -> {
            seed(repository, passwordEncoder,
                    environment.getProperty("ADMIN_NAME", "System Administrator"),
                    environment.getProperty("ADMIN_EMAIL"),
                    environment.getProperty("ADMIN_PASSWORD"),
                    Role.ADMIN);
            seed(repository, passwordEncoder,
                    environment.getProperty("WORKER_NAME", "Field Worker"),
                    environment.getProperty("WORKER_EMAIL"),
                    environment.getProperty("WORKER_PASSWORD"),
                    Role.WORKER);
        };
    }

    private void seed(UserRepository repository, PasswordEncoder encoder,
                      String name, String email, String password, Role role) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) return;
        String normalizedEmail = email.trim().toLowerCase();
        if (repository.existsByEmailIgnoreCase(normalizedEmail)) return;
        User user = new User();
        user.setName(name);
        user.setEmail(normalizedEmail);
        user.setPassword(encoder.encode(password));
        user.setRole(role);
        repository.save(user);
    }
}
