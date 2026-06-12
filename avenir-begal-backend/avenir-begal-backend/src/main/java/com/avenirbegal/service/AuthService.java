package com.avenirbegal.service;

import com.avenirbegal.dto.AuthResponse;
import com.avenirbegal.dto.LoginRequest;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final JournalService journalService;

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        Utilisateur utilisateur = (Utilisateur) authentication.getPrincipal();
        String token = jwtUtils.generateToken(utilisateur);

        journalService.enregistrer(utilisateur, "CONNEXION", "Connexion réussie");

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .id(utilisateur.getId())
                .username(utilisateur.getUsername())
                .nom(utilisateur.getNom())
                .prenom(utilisateur.getPrenom())
                .role(utilisateur.getRole())
                .build();
    }
}
