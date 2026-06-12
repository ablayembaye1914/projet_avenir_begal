package com.avenirbegal.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class WaveService {

    @Value("${wave.api.url}")
    private String waveApiUrl;

    @Value("${wave.api.key}")
    private String waveApiKey;

    @Value("${wave.beneficiary.number}")
    private String numeroBeneficiaire;

    /**
     * Initie un paiement Wave et retourne la référence de transaction.
     * À intégrer avec l'API réelle de Wave Sénégal.
     */
    public String initierPaiement(String numeroPayeur, BigDecimal montant, String description) {
        log.info("Initiation paiement Wave - payeur: {}, montant: {}, bénéficiaire: {}",
                numeroPayeur, montant, numeroBeneficiaire);

        // Référence unique pour la transaction
        String reference = "COTIS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        // TODO: Appel réel à l'API Wave Sénégal
        // Exemple d'intégration réelle :
        // POST {waveApiUrl}/checkout/sessions
        // Headers: Authorization: Bearer {waveApiKey}
        // Body: { amount, currency: "XOF", error_url, success_url, payment_method_type: "wallet_wave" }

        log.info("Référence Wave générée: {}", reference);
        return reference;
    }

    /**
     * Vérifie le statut d'une transaction Wave.
     */
    public String verifierStatut(String transactionId) {
        log.info("Vérification statut Wave pour transaction: {}", transactionId);
        // TODO: Appel GET {waveApiUrl}/checkout/sessions/{transactionId}
        return "PENDING";
    }

    public String getNumeroBeneficiaire() {
        return numeroBeneficiaire;
    }
}
