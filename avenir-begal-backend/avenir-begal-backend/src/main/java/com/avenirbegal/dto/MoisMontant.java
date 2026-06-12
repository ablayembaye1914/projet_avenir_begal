package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MoisMontant {
    private String moisLabel;
    private BigDecimal montant;
}
