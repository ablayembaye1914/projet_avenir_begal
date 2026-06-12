package com.avenirbegal.config;

import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.enums.Role;
import com.avenirbegal.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Créer l'administrateur par défaut si inexistant
        if (!utilisateurRepository.existsByUsername("admin")) {
            Utilisateur admin = Utilisateur.builder()
                    .nom("Admin")
                    .prenom("Association")
                    .telephone("774215388")
                    .village("Bégal")
                    .username("admin")
                    .password(passwordEncoder.encode("Admin@2024"))
                    .role(Role.ROLE_ADMIN)
                    .actif(true)
                    .build();
            utilisateurRepository.save(admin);
            log.info("✅ Administrateur par défaut créé - username: admin / password: Admin@2024");
            log.warn("⚠️  CHANGEZ le mot de passe admin en production !");
        }
    }
}
