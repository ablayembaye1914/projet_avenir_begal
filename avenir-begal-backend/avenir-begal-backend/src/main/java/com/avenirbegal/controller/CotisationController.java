package com.avenirbegal.controller;

import com.avenirbegal.dto.*;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.service.CotisationService;
import com.avenirbegal.service.ConfigCotisationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cotisations")
@RequiredArgsConstructor
@Tag(name = "Cotisations", description = "Gestion des cotisations")
@SecurityRequirement(name = "Bearer Auth")
public class CotisationController {

    private final CotisationService cotisationService;
    private final ConfigCotisationService configService;

    @PostMapping("/initier/{membreId}")
    @Operation(summary = "Initier un paiement de cotisation via Wave")
    public ResponseEntity<ApiResponse<CotisationResponse>> initierPaiement(
            @PathVariable Long membreId,
            @Valid @RequestBody InitierCotisationRequest request) {
        CotisationResponse response = cotisationService.initierPaiement(membreId, request);
        return ResponseEntity.ok(ApiResponse.success("Paiement initié. Veuillez confirmer sur Wave.", response));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lister toutes les cotisations (Admin)")
    public ResponseEntity<ApiResponse<List<CotisationResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(cotisationService.getToutesCotisations()));
    }

    @GetMapping("/membre/{membreId}")
    @Operation(summary = "Historique des cotisations d'un membre")
    public ResponseEntity<ApiResponse<List<CotisationResponse>>> getByMembre(@PathVariable Long membreId) {
        return ResponseEntity.ok(ApiResponse.success(cotisationService.getHistoriqueByMembre(membreId)));
    }

    @GetMapping("/suivi")
    @Operation(summary = "Suivi des cotisations par mois")
    public ResponseEntity<ApiResponse<SuiviCotisationResponse>> getSuivi(
            @RequestParam Integer mois,
            @RequestParam Integer annee) {
        return ResponseEntity.ok(ApiResponse.success(cotisationService.getSuiviMois(mois, annee)));
    }

    @GetMapping("/config")
    @Operation(summary = "Montant de la cotisation mensuelle")
    public ResponseEntity<ApiResponse<ConfigCotisationResponse>> getConfig() {
        return ResponseEntity.ok(ApiResponse.success(configService.getMontantConfig()));
    }

    @PostMapping("/config")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Définir le montant de cotisation (Admin)")
    public ResponseEntity<ApiResponse<ConfigCotisationResponse>> definirMontant(
            @Valid @RequestBody ConfigCotisationRequest request,
            @AuthenticationPrincipal Utilisateur admin) {
        ConfigCotisationResponse response = configService.definirMontant(request, admin);
        return ResponseEntity.ok(ApiResponse.success("Montant défini avec succès", response));
    }
}
