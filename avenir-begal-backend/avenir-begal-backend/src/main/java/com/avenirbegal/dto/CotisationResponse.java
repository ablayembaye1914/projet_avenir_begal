package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CotisationResponse {
    private Long id;
    private Long utilisateurId;
    private String nomMembre;
    private String prenomMembre;
    private BigDecimal montant;
    private Integer mois;
    private Integer annee;
    private LocalDateTime datePaiement;
    private String transactionWave;
    private String statut;
    private String numeroPayeur;
}
