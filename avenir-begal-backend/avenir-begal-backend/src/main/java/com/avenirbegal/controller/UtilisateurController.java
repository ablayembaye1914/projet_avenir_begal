package com.avenirbegal.controller;

import com.avenirbegal.dto.*;
import com.avenirbegal.service.UtilisateurService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/membres")
@RequiredArgsConstructor
@Tag(name = "Membres", description = "Gestion des membres")
@SecurityRequirement(name = "Bearer Auth")
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Créer un nouveau membre (Admin)")
    public ResponseEntity<ApiResponse<UtilisateurResponse>> creer(@Valid @RequestBody CreateUtilisateurRequest request) {
        UtilisateurResponse response = utilisateurService.creerMembre(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Membre créé avec succès", response));
    }

    @GetMapping
    @Operation(summary = "Lister tous les membres")
    public ResponseEntity<ApiResponse<List<UtilisateurResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(utilisateurService.getTousMembres()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtenir un membre par ID")
    public ResponseEntity<ApiResponse<UtilisateurResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(utilisateurService.getById(id)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Modifier un membre (Admin)")
    public ResponseEntity<ApiResponse<UtilisateurResponse>> modifier(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUtilisateurRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Membre modifié", utilisateurService.modifier(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Désactiver un membre (Admin)")
    public ResponseEntity<ApiResponse<Void>> supprimer(@PathVariable Long id) {
        utilisateurService.supprimer(id);
        return ResponseEntity.ok(ApiResponse.success("Membre désactivé", null));
    }
}
