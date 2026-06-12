package com.avenirbegal.controller;

import com.avenirbegal.dto.*;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.service.DepenseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/depenses")
@RequiredArgsConstructor
@Tag(name = "Dépenses", description = "Gestion des dépenses")
@SecurityRequirement(name = "Bearer Auth")
public class DepenseController {

    private final DepenseService depenseService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Ajouter une dépense (Admin)")
    public ResponseEntity<ApiResponse<DepenseResponse>> creer(
            @Valid @RequestBody CreateDepenseRequest request,
            @AuthenticationPrincipal Utilisateur admin) {
        DepenseResponse response = depenseService.creer(request, admin);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Dépense créée", response));
    }

    @GetMapping
    @Operation(summary = "Lister toutes les dépenses")
    public ResponseEntity<ApiResponse<List<DepenseResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(depenseService.getToutes()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtenir une dépense par ID")
    public ResponseEntity<ApiResponse<DepenseResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(depenseService.getById(id)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Modifier une dépense (Admin)")
    public ResponseEntity<ApiResponse<DepenseResponse>> modifier(
            @PathVariable Long id,
            @Valid @RequestBody CreateDepenseRequest request,
            @AuthenticationPrincipal Utilisateur admin) {
        return ResponseEntity.ok(ApiResponse.success("Dépense modifiée", depenseService.modifier(id, request, admin)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer une dépense (Admin)")
    public ResponseEntity<ApiResponse<Void>> supprimer(@PathVariable Long id) {
        depenseService.supprimer(id);
        return ResponseEntity.ok(ApiResponse.success("Dépense supprimée", null));
    }
}
