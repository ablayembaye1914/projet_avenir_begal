package com.avenirbegal.controller;

import com.avenirbegal.dto.*;
import com.avenirbegal.service.TresorerieService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Tableau de bord & Trésorerie")
@SecurityRequirement(name = "Bearer Auth")
public class DashboardController {

    private final TresorerieService tresorerieService;

    @GetMapping("/dashboard")
    @Operation(summary = "Tableau de bord statistiques")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success(tresorerieService.getDashboard()));
    }

    @GetMapping("/tresorerie")
    @Operation(summary = "État de la trésorerie")
    public ResponseEntity<ApiResponse<TresorerieResponse>> getTresorerie() {
        return ResponseEntity.ok(ApiResponse.success(tresorerieService.getTresorerie()));
    }
}
