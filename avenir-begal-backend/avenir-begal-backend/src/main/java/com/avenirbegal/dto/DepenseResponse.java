package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DepenseResponse {
    private Long id;
    private BigDecimal montant;
    private String description;
    private String categorie;
    private LocalDate dateDepense;
    private LocalDateTime dateCreation;
    private String createurNom;
}
