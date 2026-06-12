package com.avenirbegal.controller;

import com.avenirbegal.dto.ApiResponse;
import com.avenirbegal.dto.WaveCallbackRequest;
import com.avenirbegal.service.CotisationService;
import com.avenirbegal.service.WaveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wave")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Wave", description = "Intégration Wave Sénégal")
public class WaveController {

    private final CotisationService cotisationService;
    private final WaveService waveService;

    @PostMapping("/callback")
    @Operation(summary = "Callback Wave après paiement")
    public ResponseEntity<ApiResponse<Void>> callback(@RequestBody WaveCallbackRequest callbackRequest) {
        log.info("Callback Wave reçu: transactionId={}, statut={}",
                callbackRequest.getTransactionId(), callbackRequest.getStatus());

        try {
            cotisationService.confirmerPaiement(callbackRequest.getTransactionId(), callbackRequest.getStatus());
            return ResponseEntity.ok(ApiResponse.success("Callback traité", null));
        } catch (Exception e) {
            log.error("Erreur traitement callback Wave: {}", e.getMessage());
            return ResponseEntity.ok(ApiResponse.success("Callback reçu", null));
        }
    }

    @GetMapping("/numero-beneficiaire")
    @Operation(summary = "Numéro Wave bénéficiaire")
    public ResponseEntity<ApiResponse<String>> getNumeroBeneficiaire() {
        return ResponseEntity.ok(ApiResponse.success(waveService.getNumeroBeneficiaire()));
    }
}
