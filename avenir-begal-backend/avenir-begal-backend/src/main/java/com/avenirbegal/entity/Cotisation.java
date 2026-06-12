package com.avenirbegal.entity;

import com.avenirbegal.enums.StatutPaiement;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "cotisation")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cotisation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur utilisateur;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal montant;

    @Column(nullable = false)
    private Integer mois;   // 1-12

    @Column(nullable = false)
    private Integer annee;

    @Column(name = "date_paiement")
    private LocalDateTime datePaiement;

    @Column(name = "transaction_wave", unique = true)
    private String transactionWave;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutPaiement statut;

    @Column(name = "numero_payeur")
    private String numeroPayeur;

    @PrePersist
    public void prePersist() {
        if (this.statut == null) {
            this.statut = StatutPaiement.EN_ATTENTE;
        }
    }
}
